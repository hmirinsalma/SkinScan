# ============================================
# Dockerfile - ML Service SkinScan (Python)
# Auteur : Nourelhouda Aberffi
# ============================================

FROM python:3.11-slim

WORKDIR /app

# Variables d'environnement Python
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Dépendances système légères
RUN apt-get update && apt-get install -y \
    libglib2.0-0 \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Installer uniquement les dépendances légères (sans TensorFlow)
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir \
    fastapi==0.104.1 \
    uvicorn==0.24.0 \
    Pillow==10.1.0 \
    numpy==1.26.2 \
    scikit-learn==1.3.2

# Copier le code source
COPY . .

EXPOSE 5000

CMD ["python", "app.py"]
