FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

WORKDIR /app

# Eng zarur paketlar + ffmpeg
RUN apt-get update && apt-get install -y \
    libpq-dev \
    gcc \
    python3-dev \
    ffmpeg \
    netcat-traditional \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Pip-ni yangilash
RUN pip install --no-cache-dir --upgrade pip

# Requirements-ni alohida o'rnatish
COPY requirements.txt .
# --verbose orqali qayerda xato berayotganini aniq ko'rasiz
RUN pip install --no-cache-dir -r requirements.txt --verbose

COPY . .

CMD ["gunicorn", "app.wsgi:application", "--bind", "0.0.0.0:8000"]
