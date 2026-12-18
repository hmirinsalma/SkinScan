# 🤖 ML Service - SkinScan

Service de Machine Learning pour l'analyse dermatologique par intelligence artificielle.

## 📁 Structure

```
ml-service/
├── data/
│   ├── raw/                # Dataset HAM10000 brut (à télécharger)
│   └── processed/          # Données preprocessées
├── models/                 # Modèles entraînés (.h5, .keras)
├── notebooks/             # Jupyter notebooks pour exploration
├── src/                   # Code source Python
├── app.py                 # API Flask
└── requirements.txt       # Dépendances Python
```

## 🎯 Phase 4: Machine Learning

### Étape 1: Dataset HAM10000 ✅
- [ ] Télécharger HAM10000 depuis Kaggle ou Harvard Dataverse
- [ ] Extraire dans `data/raw/`
- [ ] Vérifier: 10,015 images + metadata CSV

### Étape 2: Exploration des Données
- [ ] Analyser distribution des classes
- [ ] Vérifier qualité des images
- [ ] Créer visualisations

### Étape 3: Preprocessing
- [ ] Resize images (224x224)
- [ ] Normalisation (0-1)
- [ ] Data augmentation
- [ ] Split train/val/test (70/15/15)

### Étape 4: Architecture CNN+LSTM
- [ ] Définir architecture
- [ ] Compiler modèle
- [ ] Préparer callbacks

### Étape 5: Entraînement
- [ ] Entraîner modèle
- [ ] Suivre métriques (accuracy, loss)
- [ ] Sauvegarder meilleur modèle

### Étape 6: Évaluation
- [ ] Calculer accuracy, precision, recall, F1
- [ ] Matrice de confusion
- [ ] Rapport de classification

### Étape 7: API Flask
- [ ] Endpoint POST /predict
- [ ] Chargement modèle
- [ ] Preprocessing image
- [ ] Retour JSON predictions

### Étape 8: Intégration .NET
- [ ] Appeler Flask depuis AnalysisController
- [ ] Remplacer mock predictions
- [ ] Tests end-to-end

### Étape 9: Tests Finaux
- [ ] Upload vraies images HAM10000
- [ ] Vérifier prédictions cohérentes
- [ ] Validation complète

---

## 📊 Dataset HAM10000

**Source:** https://www.kaggle.com/datasets/kmader/skin-cancer-mnist-ham10000

**Classes (7):**
- MEL - Melanoma (1,113 images)
- NV - Melanocytic nevus (6,705 images)
- BCC - Basal cell carcinoma (514 images)
- AKIEC - Actinic keratoses (327 images)
- BKL - Benign keratosis (1,099 images)
- DF - Dermatofibroma (115 images)
- VASC - Vascular lesions (142 images)

**Total:** 10,015 images

---

## 🛠️ Technologies

- **Python 3.10+**
- **TensorFlow / Keras** (Deep Learning)
- **Flask** (API REST)
- **Pillow** (Traitement d'images)
- **NumPy, Pandas** (Manipulation données)
- **Matplotlib, Seaborn** (Visualisations)

---

## 🚀 Quick Start

```bash
# 1. Installer dépendances
pip install -r requirements.txt

# 2. Télécharger HAM10000
# Placer dans data/raw/

# 3. Entraîner modèle
python src/train.py

# 4. Lancer API
python app.py
```

---

**Phase 4 - EMSI 2026**
