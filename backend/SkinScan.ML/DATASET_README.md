# 📊 Dataset Management - SkinScan

## 🎯 Dataset Utilisé: HAM10000

**Source:** Kaggle - Skin Cancer MNIST: HAM10000  
**Lien:** https://www.kaggle.com/datasets/kmader/skin-cancer-mnist-ham10000

**Statistiques:**
- **Total images:** 10,015 images dermatoscopiques
- **Format:** JPG
- **Résolution:** Variable (recommandé: resize à 224x224)
- **Classes:** 7 types de lésions cutanées

---

## 📁 Structure des Dossiers

```
backend/SkinScan.ML/
├── dataset/
│   ├── raw/                          # Dataset brut téléchargé
│   │   ├── HAM10000_images_part_1/  # Images partie 1
│   │   ├── HAM10000_images_part_2/  # Images partie 2
│   │   └── HAM10000_metadata.csv    # Métadonnées
│   │
│   ├── processed/                    # Dataset préprocessé
│   │   ├── train/                   # 70% - Entraînement
│   │   │   ├── akiec/              # Actinic keratoses
│   │   │   ├── bcc/                # Basal cell carcinoma
│   │   │   ├── bkl/                # Benign keratosis
│   │   │   ├── df/                 # Dermatofibroma
│   │   │   ├── mel/                # Melanoma
│   │   │   ├── nv/                 # Melanocytic nevi
│   │   │   └── vasc/               # Vascular lesions
│   │   │
│   │   ├── validation/              # 15% - Validation
│   │   │   └── [same classes]
│   │   │
│   │   └── test/                    # 15% - Test
│   │       └── [same classes]
│   │
│   └── augmented/                   # Images augmentées (optionnel)
│
└── uploads/                         # Images uploadées par utilisateurs
    └── [user_id]/
        └── [analysis_id].jpg
```

---

## 🏷️ Classes de Lésions (7 Types)

| Code  | Nom Complet                | Français              | Description                          |
|-------|----------------------------|-----------------------|--------------------------------------|
| akiec | Actinic keratoses          | Kératose actinique   | Lésion précancéreuse                 |
| bcc   | Basal cell carcinoma       | Carcinome basocellulaire | Cancer de peau (non-mélanome)    |
| bkl   | Benign keratosis           | Kératose bénigne     | Lésion bénigne                       |
| df    | Dermatofibroma             | Dermatofibrome       | Tumeur bénigne du tissu conjonctif   |
| mel   | Melanoma                   | Mélanome             | Cancer de peau (le plus dangereux)   |
| nv    | Melanocytic nevi           | Naevus mélanocytaire | Grain de beauté (bénin)              |
| vasc  | Vascular lesions           | Lésion vasculaire    | Angiome, hémangiome                  |

---

## 📥 Comment Télécharger le Dataset

### Méthode 1: Kaggle CLI (Recommandé)

```powershell
# Installer Kaggle CLI
pip install kaggle

# Configurer API token (depuis Kaggle > Account > Create New API Token)
# Placer kaggle.json dans: C:\Users\XPS\.kaggle\kaggle.json

# Télécharger dataset
cd backend/SkinScan.ML/dataset/raw
kaggle datasets download -d kmader/skin-cancer-mnist-ham10000
unzip skin-cancer-mnist-ham10000.zip
```

### Méthode 2: Téléchargement Manuel

1. Aller sur: https://www.kaggle.com/datasets/kmader/skin-cancer-mnist-ham10000
2. Cliquer **Download** (nécessite compte Kaggle)
3. Extraire dans `backend/SkinScan.ML/dataset/raw/`

---

## 🔧 Préprocessing du Dataset

### Script de Préparation

Créer `backend/SkinScan.ML/scripts/prepare_dataset.py`:

```python
import pandas as pd
import os
import shutil
from pathlib import Path
from sklearn.model_selection import train_test_split

# Chemins
RAW_DIR = Path("dataset/raw")
PROCESSED_DIR = Path("dataset/processed")
METADATA_FILE = RAW_DIR / "HAM10000_metadata.csv"

# Charger métadonnées
df = pd.read_csv(METADATA_FILE)

# Classes
CLASSES = ['akiec', 'bcc', 'bkl', 'df', 'mel', 'nv', 'vasc']

# Split: 70% train, 15% val, 15% test
train_df, temp_df = train_test_split(df, test_size=0.3, stratify=df['dx'], random_state=42)
val_df, test_df = train_test_split(temp_df, test_size=0.5, stratify=temp_df['dx'], random_state=42)

# Créer structure
for split in ['train', 'validation', 'test']:
    for class_name in CLASSES:
        (PROCESSED_DIR / split / class_name).mkdir(parents=True, exist_ok=True)

# Copier images
def copy_images(df_split, split_name):
    for _, row in df_split.iterrows():
        image_id = row['image_id']
        class_name = row['dx']
        
        # Chercher image dans part_1 ou part_2
        src1 = RAW_DIR / f"HAM10000_images_part_1/{image_id}.jpg"
        src2 = RAW_DIR / f"HAM10000_images_part_2/{image_id}.jpg"
        
        src = src1 if src1.exists() else src2
        dst = PROCESSED_DIR / split_name / class_name / f"{image_id}.jpg"
        
        shutil.copy(src, dst)

copy_images(train_df, 'train')
copy_images(val_df, 'validation')
copy_images(test_df, 'test')

print("Dataset préparé avec succès!")
print(f"Train: {len(train_df)} images")
print(f"Validation: {len(val_df)} images")
print(f"Test: {len(test_df)} images")
```

**Exécuter:**
```powershell
cd backend/SkinScan.ML
python scripts/prepare_dataset.py
```

---

## 📊 Distribution des Classes

| Classe | Nombre d'Images | Pourcentage |
|--------|-----------------|-------------|
| nv     | 6,705           | 67.0%       |
| mel    | 1,113           | 11.1%       |
| bkl    | 1,099           | 11.0%       |
| bcc    | 514             | 5.1%        |
| akiec  | 327             | 3.3%        |
| vasc   | 142             | 1.4%        |
| df     | 115             | 1.1%        |

⚠️ **Dataset déséquilibré!** Utiliser **data augmentation** pour équilibrer.

---

## 🔄 Data Augmentation (Phase 4)

```python
from tensorflow.keras.preprocessing.image import ImageDataGenerator

datagen = ImageDataGenerator(
    rotation_range=20,
    width_shift_range=0.2,
    height_shift_range=0.2,
    horizontal_flip=True,
    zoom_range=0.2,
    fill_mode='nearest'
)

# Augmenter classes minoritaires (akiec, vasc, df)
```

---

## 🗄️ Stockage des Uploads Utilisateurs

### Structure Uploads

```
uploads/
├── user_a1b2c3d4.../
│   ├── analysis_e5f6g7h8....jpg      # Image uploadée
│   └── analysis_i9j0k1l2....jpg
└── user_m3n4o5p6.../
    └── analysis_q7r8s9t0....jpg
```

### Nommer les Fichiers

Format: `{analysis_id}.jpg`
- Permet de retrouver facilement l'image depuis l'ID Analysis
- Organisé par utilisateur pour la confidentialité

---

## 🚀 Utilisation dans le Code

### Phase 2 (Backend .NET):
```csharp
// Sauvegarder image uploadée
var uploadPath = $"uploads/{userId}/{analysisId}.jpg";
await File.WriteAllBytesAsync(uploadPath, imageBytes);
```

### Phase 4 (ML Python):
```python
# Charger modèle entraîné sur HAM10000
model = load_model('model/skinscan_cnn_lstm.h5')

# Prédire sur image uploadée
image = preprocess_image('uploads/user_abc/analysis_xyz.jpg')
prediction = model.predict(image)
class_name = CLASSES[np.argmax(prediction)]
```

---

## 📝 Checklist Dataset

- [ ] Télécharger HAM10000 depuis Kaggle
- [ ] Extraire dans `dataset/raw/`
- [ ] Créer `prepare_dataset.py`
- [ ] Exécuter preprocessing (train/val/test split)
- [ ] Vérifier structure des dossiers
- [ ] Implémenter data augmentation (Phase 4)
- [ ] Entraîner CNN+LSTM (Phase 4)
- [ ] Tester précision (target: >85%)

---

## 🔗 Ressources

- **Kaggle Dataset:** https://www.kaggle.com/datasets/kmader/skin-cancer-mnist-ham10000
- **Paper Original:** Tschandl et al. (2018) - "The HAM10000 dataset"
- **Documentation:** https://arxiv.org/abs/1803.10417

---

**Dernière mise à jour:** 18 novembre 2026
