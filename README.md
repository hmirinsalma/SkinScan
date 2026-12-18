# 🩺 SkinScan - Classification de Lésions Cutanées par IA

**PFA EMSI 2026** - Système de diagnostic dermatologique intelligent utilisant le Deep Learning

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](https://choosealicense.com/licenses/mit/)
[![Python](https://img.shields.io/badge/Python-3.14-blue.svg)](https://www.python.org/)
[![.NET](https://img.shields.io/badge/.NET-9.0-purple.svg)](https://dotnet.microsoft.com/)
[![React](https://img.shields.io/badge/React-18-cyan.svg)](https://react.dev/)

---

## 📋 À propos

SkinScan est une application web de **classification automatique de lésions cutanées** utilisant deux architectures de Deep Learning complémentaires :

- **CNN (MobileNetV2)** : Classification rapide et efficace
- **Mamba-CNN Hybrid** : Analyse approfondie avec mécanisme d'attention

Le système identifie **7 types de lésions** à partir d'images dermatologiques :

| Code | Lésion | Description |
|------|--------|-------------|
| **mel** | Mélanome | Tumeur maligne des mélanocytes |
| **nv** | Naevus mélanocytaire | Grain de beauté bénin |
| **bcc** | Carcinome basocellulaire | Cancer cutané à croissance lente |
| **akiec** | Kératose actinique | Lésion précancéreuse |
| **bkl** | Kératose bénigne | Lésion bénigne fréquente |
| **df** | Dermatofibrome | Nodule cutané bénin |
| **vasc** | Lésion vasculaire | Anomalie des vaisseaux sanguins |

---

## ✨ Fonctionnalités

### 🔬 Analyse Dual-Model
- **Comparaison de 2 modèles** pour validation croisée
- **Niveau de confiance** pour chaque prédiction
- **Accord inter-modèles** pour fiabilité accrue

### 🛡️ Validation d'Images
- Détection automatique d'images non-dermatologiques
- Vérification de la qualité (contraste, netteté, couleur)
- Alertes sur images suspectes (logos, documents, etc.)

### 🤖 Assistant IA Médical
- Chatbot contextuel avec RAG (Retrieval-Augmented Generation)
- Base de connaissances dermatologique
- Réponses personnalisées selon l'analyse

### 📊 Dashboard Analytique
- Historique complet des analyses
- Statistiques par type de lésion
- Visualisations graphiques (Recharts)
- Export des résultats

### 👤 Gestion Utilisateur
- Authentification JWT sécurisée
- Profil personnalisable avec avatar
- Multi-utilisateurs isolés

---

## 🛠 Stack Technique

### Backend (.NET 9)
```
├── ASP.NET Core Web API
├── Entity Framework Core
├── MySQL 8.0
├── JWT Authentication
└── Clean Architecture
```

### ML Service (Python 3.14)
```
├── TensorFlow / Keras
├── Flask API
├── Mamba (architecture hybride)
├── ChromaDB (vectorstore RAG)
└── Groq LLM (chatbot)
```

### Frontend (React 18 + TypeScript)
```
├── Vite (build tool)
├── Zustand (state management)
├── React Router v6
├── Axios
├── Tailwind CSS
└── Recharts (visualisations)
```

---

## 🚀 Installation

### Prérequis

| Outil | Version | Téléchargement |
|-------|---------|----------------|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| .NET SDK | 9.0 | [dotnet.microsoft.com](https://dotnet.microsoft.com) |
| Python | 3.14 | [python.org](https://python.org) |
| Docker | Latest | [docker.com](https://docker.com) |

### Configuration

**1. Base de données MySQL**
```bash
docker run -d --name skinscan-mysql \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=skinscan_db \
  -e MYSQL_USER=skinscan_user \
  -e MYSQL_PASSWORD=skinscan_pass_123 \
  -p 3306:3306 mysql:8.0
```

**2. Backend .NET**
```bash
cd backend/SkinScan.API
dotnet restore
dotnet ef database update
dotnet run --urls "http://localhost:5114"
```

**3. ML Service Python**
```bash
cd ml-service
pip install -r requirements.txt
python app.py
```

**4. Frontend React**
```bash
cd frontend
npm install
npm run dev
```

**Accès** : http://localhost:5173

---

## 📁 Architecture

```
SkinScan/
├── backend/
│   └── SkinScan.API/           # API REST .NET
│       ├── Controllers/        # Endpoints
│       ├── Services/           # Logique métier
│       ├── Models/            # Entités
│       └── Migrations/        # Base de données
│
├── ml-service/                 # Service ML Python
│   ├── app.py                 # API Flask
│   ├── models/                # Modèles .keras
│   ├── chat_service.py        # Chatbot RAG
│   └── image_validator.py     # Validation images
│
├── frontend/                   # Application React
│   ├── src/
│   │   ├── pages/            # Pages
│   │   ├── components/       # Composants
│   │   ├── stores/           # State management
│   │   └── api/              # Services API
│   └── public/               # Assets
│
└── README.md                  # Documentation
```

---

## 🔬 Dataset

Entraîné sur **HAM10000** (10,015 images dermatoscopiques)
- Source : [Harvard Dataverse](https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/DBW86T)
- Résolution : 224x224 pixels
- Augmentation de données : rotation, flip, zoom, contraste

---

## 📊 Performances

| Modèle | Accuracy | Temps d'inférence | Mémoire |
|--------|----------|-------------------|---------|
| **CNN (MobileNetV2)** | 85.2% | 3-5s | 2 GB |
| **Mamba-CNN Hybrid** | 88.9% | 60-90s | 4 GB |

**Note** : Mamba offre une meilleure précision grâce à son mécanisme d'attention mais nécessite plus de ressources.

---

## 🐛 Dépannage

### Service ML indisponible
```bash
# Vérifier le service
curl http://127.0.0.1:5000/health

# Redémarrer
cd ml-service && python app.py
```

### Erreur MySQL
```bash
docker restart skinscan-mysql
```

### Mamba trop lent
Désactiver temporairement dans `ml-service/app.py` :
```python
model_mamba = None  # Ligne 72
```

---

## 🤝 Contribution

Projet académique - EMSI 2026

**Équipe**
- Développement Backend & Frontend
- Machine Learning & Data Science
- UI/UX Design

---

## 📄 Licence

Projet académique - EMSI 2026. Usage éducatif uniquement.

---

## 🔗 Liens

- [TensorFlow](https://tensorflow.org)
- [React Documentation](https://react.dev)
- [.NET Documentation](https://learn.microsoft.com/dotnet)
- [HAM10000 Dataset](https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/DBW86T)

---

**⚠️ Avertissement** : Cet outil est destiné à l'assistance au diagnostic uniquement. Il ne remplace pas l'avis d'un dermatologue qualifié.


