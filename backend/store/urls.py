from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('register/',views.register_view),
    path('token/',TokenObtainPairView.as_view(),name='token_obtain_pair'),  #login
    path('token/refresh/',TokenRefreshView.as_view(),name='token_refresh'),
    path('products/',views.get_products),
    path('products/<int:pk>/',views.get_product),
    path('categories/',views.get_categories),
    path('cart/',views.get_cart),
    path('cart/add/',views.add_to_cart),
    path('cart/remove/',views.remove_from_cart),
    path('cart/update/',views.update_cart_quantity),
    path('orders/create/',views.create_order),
    path('wishlist/', views.get_wishlist),
    path('wishlist/add/', views.add_to_wishlist),
    path('wishlist/remove/', views.remove_from_wishlist),
     # ADMIN DASHBOARD
    path('admin/dashboard/', views.admin_dashboard),
    path('admin/products/', views.admin_products),
    path('admin/products/<int:pk>/', views.admin_product_detail),
    path('admin/orders/', views.admin_orders),
    path("admin/customers/", views.admin_customers),

    path("admin/sales-report/", views.admin_sales_report),
    path('orders/my/', views.my_orders),
    path('admin/orders/<int:pk>/status/',views.update_order_status),
    path('products/<int:pk>/reviews/',views.product_reviews,name='product_reviews'),
    path('apply-coupon/', views.apply_coupon),
    path('orders/<int:order_id>/invoice/',views.generate_invoice),
    path('chatbot/', views.chatbot_reply),
    path('profile/', views.user_profile, name='user_profile'),
    path('orders/<int:order_id>/cancel/', views.cancel_order),
]
