import json
from django.contrib import admin
from django.db import models
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from django.utils.timezone import now, timedelta
from django.urls import reverse_lazy

# Unfold importlari
from unfold.admin import ModelAdmin
from unfold.components import BaseComponent, register_component
from unfold_markdown.widgets import MarkdownWidget


# O'z modellaringiz
from .models import BaseUser, Post, Comment, Like

# --- STANDART MODELLARNI QAYTA RO'YXATDAN O'TKAZISH ---

# --- DASHBOARD KOMPONENTLARI (GRAFIKLAR) ---

@register_component
class UsersPerDayChart(BaseComponent):
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        days = [now() - timedelta(days=i) for i in range(6, -1, -1)]
        labels = [d.strftime("%a") for d in days]
        data = [BaseUser.objects.filter(created_at__date=d.date()).count() for d in days]
        
        context.update({
            "height": 300,
            "data": json.dumps({
                "labels": labels,
                "datasets": [{"label": "Yangi foydalanuvchilar", "data": data, "backgroundColor": "#6366f1"}]
            })
        })
        return context

@register_component
class UserStatusChart(BaseComponent):
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        active = BaseUser.objects.filter(is_active=True).count()
        inactive = BaseUser.objects.filter(is_active=False).count()
        
        context.update({
            "height": 300,
            "data": json.dumps({
                "labels": ["Faol", "Nofaol"],
                "datasets": [{"data": [active, inactive], "backgroundColor": ["#10b981", "#ef4444"]}]
            })
        })
        return context

# --- MODELLARNI ADMIN PANELGA QO'SHISH ---

@admin.register(BaseUser)
class BaseUserAdmin(ModelAdmin):
    list_display = (
        'telegram_id_link', 
        'username_link',     
        'phone',
        'full_name',
        'status_badge',      
        'created_at_formatted'
    )
    search_fields = ('telegram_id', 'username', 'phone', 'full_name')
    list_filter = ('is_active', 'created_at')
    ordering = ('-created_at',)
    
    def telegram_id_link(self, obj):
        return format_html('<strong>{}</strong>', obj.telegram_id)
    telegram_id_link.short_description = "Telegram ID"
    
    def username_link(self, obj):
        if obj.username:
            return format_html(
                '<a href="https://t.me{0}" target="_blank" style="text-decoration:none; display:flex; align-items:center; gap:5px;">'
                '<span style="color: #0088cc; font-weight: 500;">@{0}</span>'
                '</a>', obj.username
            )
        return "-"
    username_link.short_description = "Telegram"
    
    def status_badge(self, obj):
        color = "#10b981" if obj.is_active else "#ef4444"
        text = "Faol" if obj.is_active else "Nofaol"
        return mark_safe(f'<span style="background:{color}; color:white; padding:2px 8px; border-radius:10px; font-size:11px;">{text}</span>')
    status_badge.short_description = "Holati"

    def created_at_formatted(self, obj):
        return obj.created_at.strftime("%Y-%m-%d")
    created_at_formatted.short_description = "Qo'shilgan sana"

# ... oldingi importlar ...
from .models import BaseUser, Post, Comment, Like, Video # Video qo'shildi

@admin.register(Post)
class PostAdmin(ModelAdmin):
    list_display = [
        'display_thumbnail', # Kichik rasm
        'title', 
        'author', 
        'processing_badge',   # Video holati (Badge)
        'status', 
        'publish', 
        'views'
    ]
    list_filter = ['status', 'processing_status', 'created', 'author']
    search_fields = ['title', 'body']
    prepopulated_fields = {'slug': ('title',)}
    date_hierarchy = 'publish'
    
    # Markdown va boshqa sozlamalar
    formfield_overrides = {
        models.TextField: {"widget": MarkdownWidget},
    }

    # Video holatini ko'rsatuvchi badge
    def processing_badge(self, obj):
        colors = {
            'pending': '#6366f1',    # Binafsha
            'processing': '#f59e0b', # To'q sariq
            'completed': '#10b981',  # Yashil
            'failed': '#ef4444',     # Qizil
        }
        color = colors.get(obj.processing_status, "#6b7280")
        label = dict(obj.PROCESS_STATUS).get(obj.processing_status, obj.processing_status)
        return mark_safe(
            f'<span style="background:{color}; color:white; padding:3px 10px; '
            f'border-radius:12px; font-size:11px; font-weight:600;">{label}</span>'
        )
    processing_badge.short_description = "Video holati"

    # Post muqovasini admin ro'yxatida ko'rsatish
    def display_thumbnail(self, obj):
        if obj.auto_thumbnail:
            # MinIO dagi rasm URL manzilini ko'rsatadi
            return format_html('<img src="{}" style="width: 50px; height: 30px; border-radius:4px; object-fit:cover;" />', obj.auto_thumbnail)
        return "-"
    display_thumbnail.short_description = "Poster"

@admin.register(Video)
class VideoAdmin(ModelAdmin):
    list_display = ['shorts_badge', 'processing_status_badge', 'duration_formatted']
    list_filter = ['shorts', 'processing_status']
    
    def shorts_badge(self, obj):
        if obj.shorts:
            return mark_safe('<span style="color:#ef4444; font-weight:bold;">📱 Shorts</span>')
        return "📺 Video"
    shorts_badge.short_description = "Format"

    def processing_status_badge(self, obj):
        # Yuqoridagi badge mantiqi bilan bir xil
        color = "#10b981" if obj.processing_status == 'completed' else "#f59e0b"
        if obj.processing_status == 'failed': color = "#ef4444"
        return mark_safe(f'<div style="width:10px; height:10px; background:{color}; border-radius:50%; display:inline-block; margin-right:5px;"></div>{obj.processing_status}')
    
    def duration_formatted(self, obj):
        if obj.duration:
            return f"{int(obj.duration // 60)}:{int(obj.duration % 60):02d}"
        return "-"
    duration_formatted.short_description = "Davomiyligi"

@admin.register(Comment)
class CommentAdmin(ModelAdmin):
    list_display = ['post', 'created', 'active']
    list_filter = ['active', 'created']
    search_fields = ['body']
    actions = ['approve_comments']

    def approve_comments(self, request, queryset):
        queryset.update(active=True)
    approve_comments.short_description = "Tanlangan izohlarni tasdiqlash"

@admin.register(Like)
class LikeAdmin(ModelAdmin):
    list_display = ['user', 'post', 'created_at']
    list_filter = ['created_at']
