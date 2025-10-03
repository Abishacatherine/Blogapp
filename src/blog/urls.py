
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

router = DefaultRouter()
router.register(r'posts', views.BlogPostViewSet)

urlpatterns = [
    # API endpoints
    path('api/', include(router.urls)),
    path('api/auth/register/', views.register, name='register'),
    path('api/auth/login/', views.login, name='login'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # HTML pages
    path('', views.register_page, name='register_page'),
    path('login/', views.login_page, name='login_page'),
    path('blog/', views.blog_page, name='blog_page'),
    path('post/', views.post_detail_page, name='post_detail_page'),
    path('recent-posts/', views.recent_posts_page, name='recent_posts_page'),
]

