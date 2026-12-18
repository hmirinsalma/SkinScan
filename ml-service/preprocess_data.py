"""
Script de prétraitement du dataset HAM10000
- Redimensionnement des images
- Normalisation
- Séparation Train/Val/Test
- Calcul des class weights
"""

import os
import numpy as np
import pandas as pd
from pathlib import Path
from PIL import Image
import json
from sklearn.model_selection import train_test_split
from sklearn.utils.class_weight import compute_class_weight
from tqdm import tqdm
import shutil

# Configuration
DATA_DIR = Path("data/raw")
PROCESSED_DIR = Path("data/processed")
METADATA_FILE = DATA_DIR / "HAM10000_metadata.csv"
IMAGES_DIR_1 = DATA_DIR / "HAM10000_images_part_1"
IMAGES_DIR_2 = DATA_DIR / "HAM10000_images_part_2"

# Paramètres de prétraitement
IMG_SIZE = (224, 224)  # Taille standard pour CNN
TRAIN_RATIO = 0.70
VAL_RATIO = 0.15
TEST_RATIO = 0.15
RANDOM_STATE = 42

# Mapping des classes
CLASS_NAMES = {
    'akiec': 'Kératose actinique',
    'bcc': 'Carcinome basocellulaire',
    'bkl': 'Kératose bénigne',
    'df': 'Dermatofibrome',
    'mel': 'Mélanome',
    'nv': 'Naevus (grain de beauté)',
    'vasc': 'Lésion vasculaire'
}

# Mapping vers indices numériques
CLASS_TO_IDX = {
    'akiec': 0,
    'bcc': 1,
    'bkl': 2,
    'df': 3,
    'mel': 4,
    'nv': 5,
    'vasc': 6
}

IDX_TO_CLASS = {v: k for k, v in CLASS_TO_IDX.items()}

def load_metadata():
    """Charge les métadonnées"""
    print("📂 Chargement des métadonnées...")
    df = pd.read_csv(METADATA_FILE)
    print(f"✅ {len(df)} images chargées\n")
    return df

def find_image_path(image_id):
    """Trouve le chemin complet d'une image"""
    path1 = IMAGES_DIR_1 / f"{image_id}.jpg"
    path2 = IMAGES_DIR_2 / f"{image_id}.jpg"
    
    if path1.exists():
        return path1
    elif path2.exists():
        return path2
    else:
        return None

def split_dataset(df):
    """Sépare le dataset en Train/Val/Test avec stratification"""
    print("=" * 70)
    print("✂️  SÉPARATION DU DATASET")
    print("=" * 70)
    
    # D'abord séparer train+val (85%) et test (15%)
    train_val_df, test_df = train_test_split(
        df,
        test_size=TEST_RATIO,
        stratify=df['dx'],
        random_state=RANDOM_STATE
    )
    
    # Ensuite séparer train (70%) et val (15%) du total
    # Val représente 15/85 ≈ 0.176 du train+val
    val_ratio_adjusted = VAL_RATIO / (TRAIN_RATIO + VAL_RATIO)
    
    train_df, val_df = train_test_split(
        train_val_df,
        test_size=val_ratio_adjusted,
        stratify=train_val_df['dx'],
        random_state=RANDOM_STATE
    )
    
    print(f"\n📊 Répartition du dataset:")
    print(f"  Training:   {len(train_df):5d} images ({len(train_df)/len(df)*100:.1f}%)")
    print(f"  Validation: {len(val_df):5d} images ({len(val_df)/len(df)*100:.1f}%)")
    print(f"  Test:       {len(test_df):5d} images ({len(test_df)/len(df)*100:.1f}%)")
    print(f"  Total:      {len(df):5d} images")
    
    # Afficher distribution par classe
    print(f"\n📈 Distribution par classe:")
    print(f"{'Classe':<30} {'Train':>8} {'Val':>8} {'Test':>8}")
    print("-" * 70)
    
    for class_code in sorted(CLASS_TO_IDX.keys()):
        class_name = CLASS_NAMES[class_code]
        train_count = len(train_df[train_df['dx'] == class_code])
        val_count = len(val_df[val_df['dx'] == class_code])
        test_count = len(test_df[test_df['dx'] == class_code])
        print(f"{class_name:<30} {train_count:>8} {val_count:>8} {test_count:>8}")
    
    print()
    return train_df, val_df, test_df

def compute_class_weights(train_df):
    """Calcule les poids des classes pour compenser le déséquilibre"""
    print("=" * 70)
    print("⚖️  CALCUL DES CLASS WEIGHTS")
    print("=" * 70)
    
    # Convertir les classes en indices
    y_train = train_df['dx'].map(CLASS_TO_IDX).values
    
    # Calculer les poids
    class_weights = compute_class_weight(
        class_weight='balanced',
        classes=np.unique(y_train),
        y=y_train
    )
    
    # Créer un dictionnaire
    class_weight_dict = {i: weight for i, weight in enumerate(class_weights)}
    
    print("\n📊 Poids calculés pour chaque classe:")
    for idx, weight in class_weight_dict.items():
        class_code = IDX_TO_CLASS[idx]
        class_name = CLASS_NAMES[class_code]
        print(f"  {class_name:<30} (index {idx}): {weight:.4f}")
    
    print()
    return class_weight_dict

def preprocess_and_save_split(df, split_name, base_output_dir):
    """Prétraite et sauvegarde un split (train/val/test)"""
    print(f"🔄 Traitement du split: {split_name.upper()}")
    
    # Créer les dossiers pour chaque classe
    split_dir = base_output_dir / split_name
    split_dir.mkdir(parents=True, exist_ok=True)
    
    for class_code in CLASS_TO_IDX.keys():
        class_dir = split_dir / class_code
        class_dir.mkdir(exist_ok=True)
    
    # Traiter chaque image
    success_count = 0
    error_count = 0
    
    for idx, row in tqdm(df.iterrows(), total=len(df), desc=f"  Processing {split_name}"):
        image_id = row['image_id']
        class_code = row['dx']
        
        # Trouver l'image
        image_path = find_image_path(image_id)
        if image_path is None:
            error_count += 1
            continue
        
        try:
            # Charger l'image
            img = Image.open(image_path)
            
            # Redimensionner
            img_resized = img.resize(IMG_SIZE, Image.Resampling.LANCZOS)
            
            # Sauvegarder dans le dossier de classe approprié
            output_path = split_dir / class_code / f"{image_id}.jpg"
            img_resized.save(output_path, 'JPEG', quality=95)
            
            success_count += 1
            
        except Exception as e:
            print(f"\n  ❌ Erreur avec {image_id}: {e}")
            error_count += 1
    
    print(f"  ✅ {success_count} images traitées")
    if error_count > 0:
        print(f"  ⚠️  {error_count} erreurs")
    print()
    
    return success_count, error_count

def save_metadata(train_df, val_df, test_df, class_weight_dict, output_dir):
    """Sauvegarde les métadonnées et configurations"""
    print("=" * 70)
    print("💾 SAUVEGARDE DES MÉTADONNÉES")
    print("=" * 70)
    
    metadata = {
        'dataset_info': {
            'total_images': len(train_df) + len(val_df) + len(test_df),
            'train_images': len(train_df),
            'val_images': len(val_df),
            'test_images': len(test_df),
            'num_classes': len(CLASS_TO_IDX),
            'image_size': IMG_SIZE,
            'train_ratio': TRAIN_RATIO,
            'val_ratio': VAL_RATIO,
            'test_ratio': TEST_RATIO,
            'random_state': RANDOM_STATE
        },
        'class_mapping': {
            'class_to_idx': CLASS_TO_IDX,
            'idx_to_class': IDX_TO_CLASS,
            'class_names': CLASS_NAMES
        },
        'class_weights': class_weight_dict,
        'class_distribution': {
            'train': train_df['dx'].value_counts().to_dict(),
            'val': val_df['dx'].value_counts().to_dict(),
            'test': test_df['dx'].value_counts().to_dict()
        }
    }
    
    # Sauvegarder en JSON
    metadata_path = output_dir / "dataset_metadata.json"
    with open(metadata_path, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Métadonnées sauvegardées: {metadata_path}")
    
    # Sauvegarder les DataFrames séparés
    train_df.to_csv(output_dir / "train_metadata.csv", index=False)
    val_df.to_csv(output_dir / "val_metadata.csv", index=False)
    test_df.to_csv(output_dir / "test_metadata.csv", index=False)
    
    print(f"✅ CSV sauvegardés:")
    print(f"  - train_metadata.csv")
    print(f"  - val_metadata.csv")
    print(f"  - test_metadata.csv")
    print()

def create_preprocessing_summary(output_dir):
    """Crée un fichier README avec le résumé du prétraitement"""
    summary = f"""# Prétraitement du Dataset HAM10000

## Configuration

- **Taille des images**: {IMG_SIZE[0]}x{IMG_SIZE[1]} pixels
- **Format**: JPEG, RGB
- **Normalisation**: Pixels 0-255 (normalisation 0-1 lors du chargement)

## Répartition du Dataset

- **Training**: {TRAIN_RATIO*100:.0f}%
- **Validation**: {VAL_RATIO*100:.0f}%
- **Test**: {TEST_RATIO*100:.0f}%

## Structure des Dossiers

```
data/processed/
├── train/
│   ├── akiec/
│   ├── bcc/
│   ├── bkl/
│   ├── df/
│   ├── mel/
│   ├── nv/
│   └── vasc/
├── val/
│   └── [mêmes classes]
├── test/
│   └── [mêmes classes]
├── dataset_metadata.json
├── train_metadata.csv
├── val_metadata.csv
└── test_metadata.csv
```

## Classes

1. **akiec** - Kératose actinique
2. **bcc** - Carcinome basocellulaire
3. **bkl** - Kératose bénigne
4. **df** - Dermatofibrome
5. **mel** - Mélanome
6. **nv** - Naevus (grain de beauté)
7. **vasc** - Lésion vasculaire

## Class Weights

Les poids des classes ont été calculés avec la méthode 'balanced' de scikit-learn
pour compenser le déséquilibre du dataset (NV représente ~67% des données).

Voir `dataset_metadata.json` pour les valeurs exactes.

## Prochaines Étapes

1. Créer le modèle CNN
2. Implémenter Data Augmentation
3. Entraîner le modèle
4. Évaluer sur le test set
"""
    
    readme_path = output_dir / "PREPROCESSING_README.md"
    with open(readme_path, 'w', encoding='utf-8') as f:
        f.write(summary)
    
    print(f"✅ README créé: {readme_path}\n")

def main():
    """Fonction principale"""
    print("\n" + "=" * 70)
    print("🔧 PRÉTRAITEMENT DU DATASET HAM10000")
    print("=" * 70 + "\n")
    
    # Vérifier que les fichiers existent
    if not METADATA_FILE.exists():
        print(f"❌ Erreur: Fichier métadonnées non trouvé: {METADATA_FILE}")
        return
    
    # Créer le dossier de sortie
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    
    # 1. Charger les métadonnées
    df = load_metadata()
    
    # 2. Séparer le dataset
    train_df, val_df, test_df = split_dataset(df)
    
    # 3. Calculer les class weights
    class_weight_dict = compute_class_weights(train_df)
    
    # 4. Prétraiter et sauvegarder chaque split
    print("=" * 70)
    print("🖼️  PRÉTRAITEMENT DES IMAGES")
    print("=" * 70)
    print(f"Redimensionnement vers {IMG_SIZE[0]}x{IMG_SIZE[1]} pixels...\n")
    
    train_success, train_errors = preprocess_and_save_split(train_df, 'train', PROCESSED_DIR)
    val_success, val_errors = preprocess_and_save_split(val_df, 'val', PROCESSED_DIR)
    test_success, test_errors = preprocess_and_save_split(test_df, 'test', PROCESSED_DIR)
    
    # 5. Sauvegarder les métadonnées
    save_metadata(train_df, val_df, test_df, class_weight_dict, PROCESSED_DIR)
    
    # 6. Créer le README
    create_preprocessing_summary(PROCESSED_DIR)
    
    # Résumé final
    print("=" * 70)
    print("✅ PRÉTRAITEMENT TERMINÉ")
    print("=" * 70)
    print(f"\n📊 Résumé:")
    print(f"  Images traitées avec succès: {train_success + val_success + test_success}")
    print(f"  Erreurs: {train_errors + val_errors + test_errors}")
    print(f"\n📁 Dossier de sortie: {PROCESSED_DIR.absolute()}")
    print(f"\n💡 Prochaine étape: Créer et entraîner le modèle CNN\n")

if __name__ == "__main__":
    main()
