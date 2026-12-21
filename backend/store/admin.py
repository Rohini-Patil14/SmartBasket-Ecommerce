from django.contrib import admin
from .models import Category, Product, UserProfile, Order, OrderItem
from .models import Coupon

admin.site.register(Category)
admin.site.register(Product)
admin.site.register(UserProfile)
admin.site.register(Order)
admin.site.register(OrderItem)

@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = (
        'code',
        'discount_type',
        'discount_value',
        'expiry_date',
        'active',
        'used_count'
    )

    search_fields = ('code',)
    list_filter = ('discount_type', 'active', 'expiry_date')
# Register your models here.
