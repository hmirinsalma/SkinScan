# ============================================
# Dockerfile - ML Service SkinScan (Python + FastAPI)
# Auteur : Nourelhouda Aberffi
# ============================================

# On utilise Python 3.11 (version stable compatible avec TensorFlow 2.15)
FROM python:3.11-slim

# Définir le dossier de travail
WORKDIR /app

# Variables d'environnement pour optimiser Python dans Docker
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Installer les dépendances système nécessaires pour OpenCV et TensorFlow
RUN apt-get update && apt-get install -y \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Copier uniquement requirements.txt en premier (optimisation cache)
COPY requirements.txt .

# Installer les dépendances Python
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copier tout le code source
COPY . .

# Exposer le port 5000 (port du service ML)
EXPOSE 5000

# Démarrer le service ML
CMD ["python", "app.py"]
