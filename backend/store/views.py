from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth.models import User
from .serializers import RegisterSerializer, UserSerializer,UserProfileSerializer
from rest_framework import status 
from .models import Product,Category,Cart,CartItem,Order,OrderItem, Coupon,UserProfile
from .serializers import ProductSerializer, CategorySerializer,CartItemSerializer,CartSerializer
from django.db.models import OuterRef, Subquery, Sum, IntegerField, Value, Count,Avg
from django.db.models.functions import Coalesce,TruncMonth
from decimal import Decimal, InvalidOperation
from .models import WishlistItem,ProductReview
from rest_framework.permissions import IsAdminUser
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.decorators import parser_classes
from .serializers import AdminProductSerializer, AdminOrderSerializer, AdminCustomerSerializer,ProductReviewSerializer
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.platypus import Table, TableStyle
from io import BytesIO
from rest_framework.permissions import AllowAny
from django.db.models import Q
import re

# Create your views here.

@api_view(['GET'])
def get_products(request):

    products = Product.objects.all()

    # Search by product name
    search = request.GET.get('search', '').strip()
    if search:
        products = products.filter(name__icontains=search)

    # Category filter
    category = request.GET.get('category')
    if category:
        products = products.filter(category__slug=category)

    # Price filter
    min_price = request.GET.get('min_price')
    max_price = request.GET.get('max_price')

    if min_price:
        products = products.filter(price__gte=min_price)

    if max_price:
        products = products.filter(price__lte=max_price)

    # Sorting
    sort = request.GET.get('sort')

    if sort == 'price_low':
        products = products.order_by('price')

    elif sort == 'price_high':
        products = products.order_by('-price')

    elif sort == 'popularity':
        sold_quantity = OrderItem.objects.filter(
            product=OuterRef('pk')
        ).values('product').annotate(
            total_sold=Sum('quantity')
        ).values('total_sold')[:1]

        products = products.annotate(
            popularity=Coalesce(
                Subquery(sold_quantity, output_field=IntegerField()),
                Value(0)
            )
        ).order_by('-popularity', 'id')

    serializer = ProductSerializer(products, many=True)

    return Response(serializer.data)


# @api_view(['GET'])
# def get_products(request):
#     products = Product.objects.all()
#     serializer = ProductSerializer(products, many=True)
#     return Response(serializer.data)

@api_view(['GET'])
def get_product(request,pk):
    try:
        product = Product.objects.get(id=pk)
        serializer = ProductSerializer(product, context={'request':request})
        return Response(serializer.data)
    except Product.DoesNotExist:
        return Response({'error':'Product not found'},status=404)

@api_view(['GET'])
def get_categories(request):
    categories = Category.objects.all()
    serializer = CategorySerializer(categories, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    cart, created = Cart.objects.get_or_create(user=request.user)
    serializer = CartSerializer(cart)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    product_id=request.data.get('product_id')
    product=Product.objects.get(id=product_id)
    cart, created = Cart.objects.get_or_create(user=request.user)
    item, created = CartItem.objects.get_or_create(cart=cart, product=product)
    if not created:
        item.quantity +=1
        item.save()
    return Response({'message':'Product added to cart',"cart":CartSerializer(cart).data})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_cart_quantity(request):
    item_id=request.data.get('item_id')
    quantity=request.data.get('quantity')

    if not item_id or quantity is None:
        return Response ({'error':'Item id and quantity are required'},status=400)
    
    try:
        item = CartItem.objects.get(id=item_id)
        if int(quantity) < 1:
            item.delete()
            return Response({'error':'quantity must be at least 1'},status=400)
        item.quantity = quantity
        item.save()
        serializer = CartSerializer(item)
        return Response(serializer.data)
    except CartItem.DoesNotExist:
        return Response({'error':'cart item not found'},status=400)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def remove_from_cart(request):
    item_id=request.data.get('item_id')
    CartItem.objects.filter(id=item_id).delete()
    return Response({'message': 'Item removed from cart'})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    try:
        data = request.data

        name = data.get('name')
        address = data.get('address')
        phone = data.get('phone')
        email = data.get('email')
        payment_method = data.get('payment_method', 'COD')

        # Validate phone number
        if not phone or not phone.isdigit() or len(phone) < 10:
            return Response(
                {'error': 'Invalid phone number'},
                status=400
            )

        # Get user cart
        cart, created = Cart.objects.get_or_create(user=request.user)

        if not cart.items.exists():
            return Response({'error': 'Cart is empty'}, status=400)

        total = sum(
            [item.product.price * item.quantity for item in cart.items.all()]
        )

        # Apply coupon
        coupon_code = data.get('coupon_code', '').strip().upper()

        discount = Decimal('0.00')
        coupon = None

        if coupon_code:
            try:
                coupon = Coupon.objects.get(code__iexact=coupon_code)

            except Coupon.DoesNotExist:
                return Response(
                    {"error": "Invalid coupon code."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            valid, message = coupon.is_valid(total)

            if not valid:
                return Response(
                    {"error": message},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if coupon.discount_type == 'percentage':
                discount = (
                    total * coupon.discount_value / Decimal('100')
                )
            else:
                discount = coupon.discount_value

            discount = min(discount, total)

        # Calculate final total
        final_total = total - discount

        # Create order
        order = Order.objects.create(
            user=request.user,
            total_amount=final_total,
            coupon=coupon,
            discount_amount=discount
        )

        # Create order items
        for item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product=item.product,
                quantity=item.quantity,
                price=item.product.price,
            )

        # Update coupon usage count
        if coupon:
            coupon.used_count += 1
            coupon.save()

        # Clear cart
        cart.items.all().delete()

        return Response({
            "message": "Order placed successfully",
            "order_id": order.id,
            "subtotal": float(total),
            "coupon_code": coupon.code if coupon else None,
            "discount": float(discount),
            "total_amount": float(final_total)
        }, status=201)

    except Exception as e:
        return Response({"error": str(e)}, status=500)

    
@api_view(['POST']) 
@permission_classes([AllowAny])
def register_view(request):  
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user=serializer.save()
        return Response({"message":"User created successfully","user":UserSerializer(user).data},status=status.HTTP_201_CREATED)
    return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)


# Get wishlist
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_wishlist(request):

    wishlist = WishlistItem.objects.filter(user=request.user)

    product_ids = wishlist.values_list('product_id', flat=True)

    return Response({
        'product_ids': list(product_ids)
    })


# Add product to wishlist
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_wishlist(request):

    product_id = request.data.get('product_id')

    try:
        product = Product.objects.get(id=product_id)

        item, created = WishlistItem.objects.get_or_create(
            user=request.user,
            product=product
        )

        return Response({
            'message': 'Added to wishlist',
            'created': created
        })

    except Product.DoesNotExist:
        return Response(
            {'error': 'Product not found'},
            status=404
        )


# Remove product from wishlist
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def remove_from_wishlist(request):

    product_id = request.data.get('product_id')

    WishlistItem.objects.filter(
        user=request.user,
        product_id=product_id
    ).delete()

    return Response({
        'message': 'Removed from wishlist'
    })


# =====================================
# ADMIN DASHBOARD
# =====================================

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_dashboard(request):

    # Total records
    total_users = User.objects.filter(
        is_staff=False,
        is_superuser=False
    ).count()

    total_products = Product.objects.count()

    total_categories = Category.objects.count()

    total_orders = Order.objects.count()

    # Total revenue
    total_revenue = Order.objects.aggregate(
        total=Sum('total_amount')
    )['total'] or 0

    # Monthly sales
    monthly_sales = (
        Order.objects
        .annotate(month=TruncMonth('created_at'))
        .values('month')
        .annotate(
            revenue=Sum('total_amount'),
            orders=Count('id')
        )
        .order_by('month')
    )

    sales_data = []

    for item in monthly_sales:
        sales_data.append({
            'month': item['month'].strftime('%b %Y'),
            'revenue': float(item['revenue'] or 0),
            'orders': item['orders']
        })

    # Recent orders
    recent_orders = Order.objects.select_related(
        'user'
    ).prefetch_related(
        'items__product'
    ).order_by('-id')[:5]

    order_serializer = AdminOrderSerializer(
        recent_orders,
        many=True
    )

    return Response({
        'total_users': total_users,
        'total_products': total_products,
        'total_categories': total_categories,
        'total_orders': total_orders,
        'total_revenue': float(total_revenue),
        'monthly_sales': sales_data,
        'recent_orders': order_serializer.data
    })


# =====================================
# ADMIN PRODUCT MANAGEMENT
# =====================================

@api_view(['GET', 'POST'])
@permission_classes([IsAdminUser])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def admin_products(request):

    if request.method == 'GET':
        products = Product.objects.select_related(
            'category'
        ).all().order_by('-id')

        serializer = AdminProductSerializer(
            products,
            many=True,
            context={'request': request}
        )

        return Response(serializer.data)

    serializer = AdminProductSerializer(
        data=request.data,
        context={'request': request}
    )

    if serializer.is_valid():
        serializer.save()
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


@api_view(["GET", "POST"])
@permission_classes([IsAdminUser])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def admin_products(request):

    if request.method == "GET":
        products = Product.objects.select_related("category").all().order_by("-id")
        serializer = AdminProductSerializer(
            products, many=True, context={"request": request}
        )
        return Response(serializer.data)

    serializer = AdminProductSerializer(
        data=request.data,
        context={"request": request}
    )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

#product manage
@api_view(["GET", "PUT", "PATCH", "DELETE"])
@permission_classes([IsAdminUser])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def admin_product_detail(request, pk):

    try:
        product = Product.objects.get(pk=pk)
    except Product.DoesNotExist:
        return Response(
            {"detail": "Product not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == "GET":
        serializer = AdminProductSerializer(product)
        return Response(serializer.data)

    if request.method == "DELETE":
        product.delete()
        return Response({"message": "Product deleted successfully"})

    serializer = AdminProductSerializer(
        product,
        data=request.data,
        partial=(request.method == "PATCH")
    )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

#order manage

@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_orders(request):
    orders = (
        Order.objects.select_related("user")
        .prefetch_related("items__product")
        .order_by("-id")
    )

    serializer = AdminOrderSerializer(orders, many=True)
    return Response(serializer.data)

#customer manage

@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_customers(request):
    customers = User.objects.filter(
        is_staff=False,
        is_superuser=False
    ).order_by("-date_joined")

    serializer = AdminCustomerSerializer(customers, many=True)
    return Response(serializer.data)
#sales report

@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_sales_report(request):

    total_orders = Order.objects.count()

    total_revenue = (
        Order.objects.aggregate(total=Sum("total_amount"))["total"] or 0
    )

    monthly_sales = (
        Order.objects
        .annotate(month=TruncMonth("created_at"))
        .values("month")
        .annotate(
            revenue=Sum("total_amount"),
            orders=Count("id")
        )
        .order_by("month")
    )

    monthly_data = [
        {
            "month": item["month"].strftime("%b %Y"),
            "revenue": float(item["revenue"] or 0),
            "orders": item["orders"]
        }
        for item in monthly_sales
    ]

    return Response({
        "total_orders": total_orders,
        "total_revenue": float(total_revenue),
        "monthly_sales": monthly_data
    })

# Customer: View own orders
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_orders(request):
    orders = Order.objects.filter(
        user=request.user
    ).prefetch_related(
        'items__product'
    ).order_by('-id')

    serializer = AdminOrderSerializer(orders, many=True)

    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_order(request, order_id):

    try:
        order = Order.objects.get(
            id=order_id,
            user=request.user
        )
    except Order.DoesNotExist:
        return Response(
            {'detail': 'Order not found'},
            status=404
        )

    if order.status not in ['Order Placed', 'Processing']:
        return Response(
            {'detail': 'This order cannot be cancelled.'},
            status=400
        )

    order.status = 'Cancelled'
    order.save()

    return Response({
        'message': 'Order cancelled successfully',
        'status': order.status
    })
# Admin: Update order status
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def update_order_status(request, pk):
    try:
        order = Order.objects.get(pk=pk)
    except Order.DoesNotExist:
        return Response(
            {"error": "Order not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    new_status = request.data.get('status')

    allowed_statuses = [
        'Order Placed',
        'Processing',
        'Shipped',
        'Delivered',
        'Cancelled'
    ]

    if new_status not in allowed_statuses:
        return Response(
            {"error": "Invalid order status"},
            status=status.HTTP_400_BAD_REQUEST
        )

    order.status = new_status
    order.save(update_fields=['status'])

    return Response({
        "message": "Order status updated successfully",
        "status": order.status
    })

@api_view(['GET', 'POST'])
def product_reviews(request, pk):

    try:
        product = Product.objects.get(pk=pk)
    except Product.DoesNotExist:
        return Response(
            {"error": "Product not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    # GET: Display reviews and average rating
    if request.method == 'GET':
        reviews = ProductReview.objects.filter(product=product)

        serializer = ProductReviewSerializer(
            reviews,
            many=True
        )

        rating_data = reviews.aggregate(
            average_rating=Avg('rating'),
            total_reviews=Count('id')
        )

        return Response({
            "average_rating": rating_data['average_rating'] or 0,
            "total_reviews": rating_data['total_reviews'],
            "reviews": serializer.data
        })

    # POST: Submit review
    if not request.user.is_authenticated:
        return Response(
            {"error": "Please login to submit a review"},
            status=status.HTTP_401_UNAUTHORIZED
        )

    rating = request.data.get('rating')
    comment = request.data.get('comment', '').strip()

    try:
        rating = int(rating)
    except (TypeError, ValueError):
        return Response(
            {"error": "Please select a valid rating"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if rating < 1 or rating > 5:
        return Response(
            {"error": "Rating must be between 1 and 5"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not comment:
        return Response(
            {"error": "Please write a review"},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Check whether this user purchased this product
    purchased = OrderItem.objects.filter(
        order__user=request.user,
        product=product
    ).exists()

    if not purchased:
        return Response(
            {"error": "Only verified purchasers can review this product"},
            status=status.HTTP_403_FORBIDDEN
        )

    # Prevent duplicate reviews
    if ProductReview.objects.filter(
        user=request.user,
        product=product
    ).exists():
        return Response(
            {"error": "You have already reviewed this product"},
            status=status.HTTP_400_BAD_REQUEST
        )

    review = ProductReview.objects.create(
        user=request.user,
        product=product,
        rating=rating,
        comment=comment
    )

    return Response(
        ProductReviewSerializer(review).data,
        status=status.HTTP_201_CREATED
    )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def apply_coupon(request):

    code = request.data.get('code', '').strip().upper()

    if not code:
        return Response(
            {"error": "Please enter a coupon code."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        coupon = Coupon.objects.get(code__iexact=code)
    except Coupon.DoesNotExist:
        return Response(
            {"error": "Invalid coupon code."},
            status=status.HTTP_404_NOT_FOUND
        )

    cart = Cart.objects.filter(user=request.user).first()

    if not cart or not cart.items.exists():
        return Response(
            {"error": "Your cart is empty."},
            status=status.HTTP_400_BAD_REQUEST
        )

    subtotal = sum(
        (item.subtotal for item in cart.items.all()),
        Decimal('0.00')
    )

    valid, message = coupon.is_valid(subtotal)

    if not valid:
        return Response(
            {"error": message},
            status=status.HTTP_400_BAD_REQUEST
        )

    if coupon.discount_type == 'percentage':
        discount = subtotal * coupon.discount_value / Decimal('100')
    else:
        discount = coupon.discount_value

    # A discount cannot exceed the cart subtotal.
    discount = min(discount, subtotal)
    final_total = subtotal - discount

    return Response({
        "message": message,
        "coupon_code": coupon.code,
        "subtotal": float(subtotal),
        "discount": float(discount),
        "final_total": float(final_total)
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def generate_invoice(request, order_id):

    order = get_object_or_404(
        Order,
        id=order_id,
        user=request.user
    )

    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)

    pdf.setTitle(f"Invoice_{order.id}")

    # Invoice heading
    pdf.setFont("Helvetica-Bold", 22)
    pdf.drawString(50, 790, "ROHINICART")

    pdf.setFont("Helvetica-Bold", 16)
    pdf.drawString(50, 750, "INVOICE")

    pdf.setFont("Helvetica", 11)
    pdf.drawString(50, 720, f"Order ID: {order.id}")
    pdf.drawString(50, 700, f"Order Date: {order.created_at}")
    pdf.drawString(50, 680, f"Customer: {request.user.username}")

    # Product details
    data = [
        ["Product", "Quantity", "Price", "Subtotal"]
    ]

    for item in order.items.all():
        subtotal = item.quantity * item.price

        data.append([
            item.product.name,
            str(item.quantity),
            f"Rs. {item.price}",
            f"Rs. {subtotal}"
        ])

    data.append(["", "", "Total", f"Rs. {order.total_amount}"])

    table = Table(data, colWidths=[180, 80, 100, 110])

    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.lightblue),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey),
        ('PADDING', (0, 0), (-1, -1), 8),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
    ]))

    table.wrapOn(pdf, 0, 0)
    table.drawOn(pdf, 50, 620 - len(data) * 25)

    pdf.save()

    buffer.seek(0)

    response = HttpResponse(
        buffer.getvalue(),
        content_type='application/pdf'
    )

    response['Content-Disposition'] = (
        f'attachment; filename="Invoice_{order.id}.pdf"'
    )

    return response

@api_view(['POST'])
@permission_classes([AllowAny])
def chatbot_reply(request):

    message = request.data.get('message', '').strip().lower()

    if not message:
        return Response({
            'reply': 'Please enter a message.'
        })

    # 1. Product questions
    if any(word in message for word in ['product', 'price', 'available', 'search', 'cost']):
        search_words = [
            word for word in re.findall(r'\w+', message)
            if word not in ['product', 'products', 'price', 'prices',
                            'available', 'search', 'cost', 'what', 'is',
                            'the', 'of', 'for', 'show', 'me', 'tell']
        ]

        if search_words:
            query = Q()
            for word in search_words:
                query |= Q(name__icontains=word)

            products = Product.objects.filter(query)[:5]

            if products.exists():
                reply = "Here are the matching products:\n"

                for product in products:
                    reply += (
                        f"\n{product.name} - ₹{product.price}"
                    )
            else:
                reply = "Sorry, I couldn't find that product. Please visit our Products page."

        else:
            products = Product.objects.all()[:5]

            if products.exists():
                reply = "Here are some of our products:\n"

                for product in products:
                    reply += f"\n{product.name} - ₹{product.price}"
            else:
                reply = "No products are available right now."

    # 2. Order status
    elif any(word in message for word in ['order', 'delivery', 'shipped', 'tracking']):

        if not request.user.is_authenticated:
            reply = "Please log in to check your order status."

        else:
            order_id_match = re.search(r'\b\d+\b', message)

            if order_id_match:
                order_id = order_id_match.group()

                order = Order.objects.filter(
                    id=order_id,
                    user=request.user
                ).first()

                if order:
                    status_value = getattr(order, 'status', 'Order Placed')
                    reply = (
                        f"Your Order #{order.id} status is: "
                        f"{status_value}."
                    )
                else:
                    reply = "Sorry, I couldn't find that order."

            else:
                order = Order.objects.filter(
                    user=request.user
                ).order_by('-id').first()

                if order:
                    status_value = getattr(order, 'status', 'Order Placed')
                    reply = (
                        f"Your latest order is #{order.id}. "
                        f"Current status: {status_value}."
                    )
                else:
                    reply = "You don't have any orders yet."

    # 3. Return questions
    elif any(word in message for word in ['return', 'refund', 'exchange']):
        reply = (
            "For return or exchange requests, please contact "
            "our customer support team with your order ID. "
            "Return eligibility depends on our store policy."
        )

    # 4. Cancellation questions
    elif any(word in message for word in ['cancel', 'cancellation']):
        reply = (
            "To request an order cancellation, please contact "
            "customer support with your order ID. "
            "Cancellation eligibility depends on your order status."
        )

    # 5. Greetings
    elif any(word in message for word in ['hello', 'hi', 'hey']):
        reply = (
            "Hello! Welcome to RohiniCart. "
            "How can I help you today?"
        )

    # 6. Default answer
    else:
        reply = (
            "I'm RohiniCart Assistant. You can ask me about "
            "products, prices, order status, returns, or cancellations."
        )

    return Response({
        'reply': reply
    })

@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def user_profile(request):

    profile, created = UserProfile.objects.get_or_create(
        user=request.user,
        defaults={'email': request.user.email}
    )

    if request.method == 'GET':
        serializer = UserProfileSerializer(profile)
        return Response(serializer.data)

    serializer = UserProfileSerializer(
        profile,
        data=request.data,
        partial=True
    )

    if serializer.is_valid():
        serializer.save()

        request.user.email = serializer.validated_data.get(
            'email', profile.email
        )
        request.user.save(update_fields=['email'])

        return Response(serializer.data)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )