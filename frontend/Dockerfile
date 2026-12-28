# ============================================
# Dockerfile - Frontend SkinScan (React + Vite)
# Auteur : Salma Hmirine
# ============================================

# ÉTAPE 1 : Build
# On utilise Node.js 20 pour compiler le projet React
FROM node:20-alpine AS builder

# Définir le dossier de travail dans le container
WORKDIR /app

# Copier les fichiers de dépendances en premier
# (optimisation : Docker met en cache cette couche si package.json ne change pas)
COPY package.json package-lock.json ./

# Installer toutes les dépendances
RUN npm ci

# Copier tout le reste du code source
COPY . .

# Compiler le projet React → génère le dossier /app/dist
RUN npx vite build

# ============================================
# ÉTAPE 2 : Production
# On utilise Nginx (serveur web léger) pour servir les fichiers compilés
FROM nginx:alpine AS production

# Copier les fichiers compilés depuis l'étape builder vers Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Exposer le port 80 (port HTTP standard)
EXPOSE 80

# Démarrer Nginx
CMD ["nginx", "-g", "daemon off;"]
