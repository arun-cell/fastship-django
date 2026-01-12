from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('verify-email/', views.verify_email, name='verify-email'),
    path('forgot-password/', views.forgot_password, name='forgot-password'),
    path('reset-password/', views.reset_password, name='reset-password'),
    path('profile/', views.ProfileView.as_view(), name='profile'),
    path('seller/profile/', views.SellerProfileView.as_view(), name='seller-profile'),
    path('partner/profile/', views.DeliveryPartnerProfileView.as_view(),
         name='partner-profile'),
    path('partner/location/', views.update_partner_location,
         name='update-partner-location'),
]
