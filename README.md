# 🩺 SkinScan - Détection Cancer de Peau par IA

**PFA EMSI 2026** - Système de diagnostic dermatologique avec Deep Learning (CNN + Mamba)

## 🚀 Démarrage rapide

### Prérequis
- Node.js 18+, .NET 9, Python 3.14, Docker

### Installation

```bash
# 1. Base de données
docker run -d --name skinscan-mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=skinscan_db -e MYSQL_USER=skinscan_user -e MYSQL_PASSWORD=skinscan_pass_123 -p 3306:3306 mysql:8.0

# 2. Backend
cd backend/SkinScan.API
dotnet restore
dotnet ef database update
dotnet run --urls "http://localhost:5114"

# 3. ML Service
cd ml-service
pip install -r requirements.txt
python app.py

# 4. Frontend
cd frontend
npm install
npm run dev
```

**Accès** : http://localhost:5173

## 📁 Structure

```
SkinScan/
├── backend/SkinScan.API/     # API .NET
├── ml-service/               # Flask ML API
├── frontend/                 # React App
├── README.md
└── .gitignore
```

## 🔧 Ports

- Frontend: 5173
- Backend: 5114
- ML Service: 5000
- MySQL: 3306

## 🐛 Troubleshooting

**Service ML indisponible** : Vérifier `python app.py` dans ml-service  
**MySQL error** : `docker start skinscan-mysql`  
**Mamba lent** : Désactiver temporairement (60-90s normal)

---

**EMSI 2026** - Tous droits réservés

