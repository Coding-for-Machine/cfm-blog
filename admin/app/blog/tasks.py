import os
import subprocess
import tempfile
import boto3
from celery import shared_task
from django.conf import settings

def get_s3_client():
    return boto3.client(
        's3',
        endpoint_url=settings.AWS_S3_ENDPOINT_URL,
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        region_name=settings.AWS_S3_REGION_NAME,
    )

@shared_task(bind=True, max_retries=3)
def process_video_professional(self, video_id: int):
    from blog.models import Video
    try:
        video = Video.objects.get(id=video_id)
        if not video.file: return {'status': 'error', 'msg': 'Video fayl topilmadi'}

        Video.objects.filter(id=video_id).update(processing_status='processing')

        with tempfile.TemporaryDirectory() as tmpdir:
            input_path = os.path.join(tmpdir, 'input.mp4')
            output_dir = os.path.join(tmpdir, 'hls')
            thumb_path = os.path.join(tmpdir, 'thumb.jpg')
            logo_path = os.path.join(settings.BASE_DIR, 'static/img/coding_for_machine.png')
            os.makedirs(output_dir)

            with video.file.open('rb') as remote_file:
                with open(input_path, 'wb') as local_file:
                    local_file.write(remote_file.read())

            scale_filter = "scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2" if video.shorts else "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2"

            # 1. HLS + Logo (5%)
            ffmpeg_cmd = [
                'ffmpeg', '-i', input_path, '-i', logo_path,
                '-filter_complex', f'[0:v]{scale_filter}[base];[1:v]scale=iw*0.10:-1[logo];[base][logo]overlay=main_w-overlay_w-20:main_h-overlay_h-20',
                '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast',
                '-c:a', 'aac', '-b:a', '128k',
                '-hls_time', '10', '-hls_list_size', '0',
                '-f', 'hls', os.path.join(output_dir, 'index.m3u8'), '-y'
            ]
            subprocess.run(ffmpeg_cmd, check=True, capture_output=True)

            # 2. Thumbnail
            subprocess.run(['ffmpeg', '-i', input_path, '-ss', '00:00:02', '-vframes', '1', '-q:v', '2', thumb_path, '-y'], check=True)

            # 3. MinIO Upload
            s3 = get_s3_client()
            bucket = settings.AWS_STORAGE_BUCKET_NAME

            for filename in os.listdir(output_dir):
                s3_key = f"media/movies/hls/{video_id}/{filename}"
                c_type = 'application/x-mpegURL' if filename.endswith('.m3u8') else 'video/mp2t'
                s3.upload_file(os.path.join(output_dir, filename), bucket, s3_key, ExtraArgs={'ContentType': c_type})

            thumb_key = f"media/movies/thumbnails/thumb_{video_id}.jpg"
            s3.upload_file(thumb_path, bucket, thumb_key, ExtraArgs={'ContentType': 'image/jpeg'})

        # 4. URL larni yasash va saqlash
        base_url = f"{settings.AWS_S3_ENDPOINT_URL}/{bucket}"
        hls_url = f"{base_url}/media/movies/hls/{video_id}/index.m3u8"
        thumb_full_url = f"{base_url}/{thumb_key}" # To'liq URL

        Video.objects.filter(id=video_id).update(
            hls_url=hls_url, 
            auto_thumbnail=thumb_full_url, 
            processing_status='completed'
        )
        return {'status': 'ok'}

    except Exception as exc:
        Video.objects.filter(id=video_id).update(processing_status='failed')
        raise self.retry(exc=exc, countdown=60)

@shared_task(bind=True, max_retries=3)
def process_post_video(self, post_id: int):
    from blog.models import Post
    try:
        post = Post.objects.get(id=post_id)
        if not post.file: return {'status': 'error'}

        Post.objects.filter(id=post_id).update(processing_status='processing')

        with tempfile.TemporaryDirectory() as tmpdir:
            input_path = os.path.join(tmpdir, 'input.mp4')
            output_dir = os.path.join(tmpdir, 'hls')
            thumb_path = os.path.join(tmpdir, 'thumb.jpg')
            logo_path = os.path.join(settings.BASE_DIR, 'static/img/coding_for_machine.png')
            os.makedirs(output_dir)

            with post.file.open('rb') as remote_file:
                with open(input_path, 'wb') as local_file:
                    local_file.write(remote_file.read())

            scale_filter = "scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2" if post.shorts else "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2"

            ffmpeg_cmd = [
                'ffmpeg', '-i', input_path, '-i', logo_path,
                '-filter_complex', f'[0:v]{scale_filter}[base];[1:v]scale=iw*0.10:-1[logo];[base][logo]overlay=main_w-overlay_w-20:main_h-overlay_h-20',
                '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast',
                '-hls_time', '10', '-hls_list_size', '0',
                '-f', 'hls', os.path.join(output_dir, 'index.m3u8'), '-y'
            ]
            subprocess.run(ffmpeg_cmd, check=True, capture_output=True)
            subprocess.run(['ffmpeg', '-i', input_path, '-ss', '00:00:02', '-vframes', '1', '-q:v', '2', thumb_path, '-y'], check=True)

            s3 = get_s3_client()
            bucket = settings.AWS_STORAGE_BUCKET_NAME

            for filename in os.listdir(output_dir):
                s3_key = f"media/posts/hls/{post_id}/{filename}"
                c_type = 'application/x-mpegURL' if filename.endswith('.m3u8') else 'video/mp2t'
                s3.upload_file(os.path.join(output_dir, filename), bucket, s3_key, ExtraArgs={'ContentType': c_type})

            thumb_key = f"media/posts/thumbs/thumb_{post_id}.jpg"
            s3.upload_file(thumb_path, bucket, thumb_key, ExtraArgs={'ContentType': 'image/jpeg'})

        # URL larni yasash va saqlash
        base_url = f"{settings.AWS_S3_ENDPOINT_URL}/{bucket}"
        hls_url = f"{base_url}/media/posts/hls/{post_id}/index.m3u8"
        thumb_full_url = f"{base_url}/{thumb_key}" # To'liq URL

        Post.objects.filter(id=post_id).update(
            hls_url=hls_url, 
            auto_thumbnail=thumb_full_url, 
            processing_status='completed'
        )
        return {'status': 'ok'}

    except Exception as exc:
        Post.objects.filter(id=post_id).update(processing_status='failed')
        raise self.retry(exc=exc, countdown=60)
