# API SkinScan - Documentation

## Authentification
JWT Bearer Token - expire apres 24h

## Controllers
- AuthController : inscription, connexion
- ScanController : upload image, retour prediction
- UserController : profil, historique

## Base de donnees
PostgreSQL via Entity Framework Core avec migrations automatiques au demarrage.
