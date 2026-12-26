# ============================================
# Dockerfile - Backend SkinScan (ASP.NET Core 8)
# Auteur : Nourelhouda Aberffi
# ============================================

# ÉTAPE 1 : Build
# On utilise le SDK .NET complet pour compiler le projet
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS builder

# Définir le dossier de travail
WORKDIR /app

# Copier le fichier projet .csproj et restaurer les dépendances NuGet
# (optimisation cache Docker)
COPY SkinScan.API/SkinScan.API.csproj ./SkinScan.API/
RUN dotnet restore ./SkinScan.API/SkinScan.API.csproj

# Copier tout le reste du code source
COPY . .

# Compiler et publier en mode Release
RUN dotnet publish ./SkinScan.API/SkinScan.API.csproj \
    --configuration Release \
    --output /app/publish \
    --no-restore

# ============================================
# ÉTAPE 2 : Production
# On utilise seulement le Runtime (plus léger que le SDK)
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS production

WORKDIR /app

# Copier uniquement les fichiers compilés depuis l'étape builder
COPY --from=builder /app/publish .

# Exposer le port 8080 (port de l'API)
EXPOSE 8080

# Démarrer l'application .NET
ENTRYPOINT ["dotnet", "SkinScan.API.dll"]
