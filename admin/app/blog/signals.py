from django.db import transaction
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Video, Post
from .tasks import process_video_professional, process_post_video

# 1. Video modeli uchun signal
@receiver(post_save, sender=Video)
def handle_video_upload(sender, instance, created, **kwargs):
    # Agar yangi video yuklansa va hali ishlov berilmagan bo'lsa
    if instance.file and instance.processing_status == 'pending':
        transaction.on_commit(
            lambda: process_video_professional.delay(instance.id)
        )

# 2. Post modeli uchun signal
@receiver(post_save, sender=Post)
def handle_post_video_upload(sender, instance, created, **kwargs):
    # Post ichidagi video fayl uchun
    if instance.file and instance.processing_status == 'pending':
        transaction.on_commit(
            lambda: process_post_video.delay(instance.id)
        )
