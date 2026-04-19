from django.conf import settings
from django.db import models
from django.urls import reverse
from django.utils import timezone
from taggit.managers import TaggableManager
from django.utils.text import slugify

class BaseUser(models.Model):
    # Telegram identifikatorlari
    telegram_id = models.BigIntegerField(unique=True, db_index=True, verbose_name="Telegram ID")
    
    # Foydalanuvchi ma'lumotlari
    username = models.CharField(max_length=150, blank=True, null=True, db_index=True, verbose_name="Foydalanuvchi nomi")
    phone = models.CharField(max_length=20, blank=True, null=True, verbose_name="Telefon raqami")
    full_name = models.CharField(max_length=255, blank=True, null=True, verbose_name="To'liq ism-sharifi")
    
    # Auth/Sess33ion ma'lumotlari
    session_id = models.IntegerField(null=True, blank=True, verbose_name="Sessiya ID")
    secret_key = models.CharField(max_length=255, blank=True, null=True, verbose_name="Maxfiy kalit")
    iat = models.IntegerField(null=True, blank=True, verbose_name="Token vaqti (IAT)", help_text="JWT iat timestamp")
    
    # Tizim vaqtlari
    last_login = models.DateTimeField(null=True, blank=True, verbose_name="Oxirgi tashrif")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Ro'yxatdan o'tgan sana")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Oxirgi tahrirlash")
    
    is_active = models.BooleanField(default=True, verbose_name="Status (Faol)")

    class Meta:
        db_table = 'users'
        verbose_name = 'Foydalanuvchi'
        verbose_name_plural = 'Foydalanuvchilar'
        ordering = ['-created_at']

    def __str__(self):
        return self.full_name or self.username or f"ID: {self.telegram_id}"

    def update_last_login(self):
        self.last_login = timezone.now()
        self.save(update_fields=['last_login'])


class PublishedManager(models.Manager):
    def get_queryset(self):
        return super().get_queryset().filter(status=Post.Status.PUBLISHED)


class Post(models.Model):
    class Status(models.TextChoices):
        DRAFT = 'DF', 'Qoralama'
        PUBLISHED = 'PB', 'Chop etilgan'

    title = models.CharField(max_length=250, verbose_name="Maqola sarlavhasi")
    slug = models.SlugField(max_length=250, unique_for_date='publish', verbose_name="URL manzili (Slug)")
    
    # BaseUser ga bog'lash
    author = models.ForeignKey(
        BaseUser, 
        on_delete=models.CASCADE, 
        related_name='blog_posts', 
        verbose_name="Muallif"
    )
    # video
    shorts = models.BooleanField(default=False)
    file = models.FileField(upload_to="movies/videos/") # Asl fayl
    poster = models.ImageField(upload_to="movies/posters/", blank=True, null=True) # Maxsus rasm
    hls_url = models.URLField(blank=True, null=True)
    auto_thumbnail = models.ImageField(upload_to="movies/thumbs/", blank=True, null=True) # Avto kadr
    
    duration = models.FloatField(null=True, blank=True)
    PROCESS_STATUS = [
        ('pending', 'Kutilmoqda'),
        ('processing', 'Ishlanmoqda'),
        ('completed', 'Tayyor'),
        ('failed', 'Xato'),
    ]
    processing_status = models.CharField(max_length=20, choices=PROCESS_STATUS, default='pending')

    
    
    body = models.TextField(verbose_name="Maqola matni")
    publish = models.DateTimeField(default=timezone.now, verbose_name="Chop etilish vaqti")
    created = models.DateTimeField(auto_now_add=True, verbose_name="Yaratilgan sana")
    updated = models.DateTimeField(auto_now=True, verbose_name="Yangilangan sana")
    status = models.CharField(max_length=2, choices=Status, default=Status.DRAFT, verbose_name="Holati")
    views = models.PositiveIntegerField(default=0, verbose_name="Ko'rishlar soni")
    likes_count = models.PositiveBigIntegerField(default=0, verbose_name="Like soni")

    objects = models.Manager()
    published = PublishedManager()
    tags = TaggableManager(verbose_name="Teglar")

    class Meta:
        ordering = ['-publish']
        indexes = [models.Index(fields=['-publish'])]
        verbose_name = "Maqola"
        verbose_name_plural = "Maqolalar"

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)


class Comment(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='comments', verbose_name="Maqola")
    user = models.ForeignKey(
        BaseUser, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='user_comments',
        verbose_name="Foydalanuvchi"
    )
    body = models.TextField(verbose_name="Izoh matni")
    created = models.DateTimeField(auto_now_add=True, verbose_name="Yozilgan vaqti")
    active = models.BooleanField(default=True, verbose_name="Tasdiqlangan")

    class Meta:
        ordering = ['created']
        verbose_name = "Izoh"
        verbose_name_plural = "Izohlar"

    def __str__(self):
        return f'{self.name}ning {self.post.title}ga izohi'


class Like(models.Model):
    user = models.ForeignKey(
        BaseUser, 
        on_delete=models.CASCADE, 
        related_name='liked_posts',
        verbose_name="Foydalanuvchi"
    )
    post = models.ForeignKey(
        Post, 
        on_delete=models.CASCADE, 
        related_name='post_likes',
        verbose_name="Maqola"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Bosilgan vaqti")

    class Meta:
        unique_together = ('user', 'post')
        verbose_name = "Layk"
        verbose_name_plural = "Layklar"

    def __str__(self):
        return f"{self.user} -> {self.post.title}"


class Video(models.Model):
    shorts = models.BooleanField(default=False)
    file = models.FileField(upload_to="movies/videos/") # Asl fayl
    poster = models.ImageField(upload_to="movies/posters/", blank=True, null=True) # Maxsus rasm
    hls_url = models.URLField(blank=True, null=True)
    auto_thumbnail = models.ImageField(upload_to="movies/thumbs/", blank=True, null=True) # Avto kadr
    
    duration = models.FloatField(null=True, blank=True)
    PROCESS_STATUS = [
        ('pending', 'Kutilmoqda'),
        ('processing', 'Ishlanmoqda'),
        ('completed', 'Tayyor'),
        ('failed', 'Xato'),
    ]
    processing_status = models.CharField(max_length=20, choices=PROCESS_STATUS, default='pending')


    class Meta:
        db_table = 'post_videos' # Bazadagi nomi