"""
Script d'exploration du dataset HAM10000
Analyse les métadonnées et affiche des visualisations
"""

import os
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from PIL import Image
from pathlib import Path

# Configuration
DATA_DIR = Path("data/raw")
METADATA_FILE = DATA_DIR / "HAM10000_metadata.csv"
IMAGES_DIR_1 = DATA_DIR / "HAM10000_images_part_1"
IMAGES_DIR_2 = DATA_DIR / "HAM10000_images_part_2"

# Mapping des classes vers noms français
CLASS_NAMES = {
    'akiec': 'Kératose actinique',
    'bcc': 'Carcinome basocellulaire',
    'bkl': 'Kératose bénigne',
    'df': 'Dermatofibrome',
    'mel': 'Mélanome',
    'nv': 'Naevus (grain de beauté)',
    'vasc': 'Lésion vasculaire'
}

def load_metadata():
    """Charge le fichier métadonnées"""
    print("📂 Chargement des métadonnées...")
    df = pd.read_csv(METADATA_FILE)
    print(f"✅ {len(df)} lignes chargées\n")
    return df

def display_basic_info(df):
    """Affiche les informations de base"""
    print("=" * 70)
    print("📊 INFORMATIONS GÉNÉRALES DU DATASET")
    print("=" * 70)
    print(f"Nombre total d'images: {len(df)}")
    print(f"Colonnes disponibles: {list(df.columns)}")
    print(f"\nPremières lignes:")
    print(df.head())
    print(f"\nTypes de données:")
    print(df.dtypes)
    print(f"\nValeurs manquantes:")
    print(df.isnull().sum())
    print()

def analyze_class_distribution(df):
    """Analyse la distribution des classes"""
    print("=" * 70)
    print("📈 DISTRIBUTION DES CLASSES")
    print("=" * 70)
    
    class_counts = df['dx'].value_counts()
    
    print("\nNombre d'images par classe:")
    for class_code, count in class_counts.items():
        class_name = CLASS_NAMES.get(class_code, class_code)
        percentage = (count / len(df)) * 100
        print(f"  {class_name:30s} ({class_code}): {count:5d} images ({percentage:5.2f}%)")
    
    print(f"\nTotal: {class_counts.sum()} images")
    print()
    
    return class_counts

def plot_class_distribution(class_counts):
    """Crée un graphique de distribution des classes"""
    print("📊 Génération du graphique de distribution...")
    
    plt.figure(figsize=(12, 6))
    
    # Mapping des codes vers noms français
    labels = [CLASS_NAMES.get(code, code) for code in class_counts.index]
    
    # Graphique en barres
    bars = plt.bar(range(len(class_counts)), class_counts.values, color='steelblue', alpha=0.8)
    plt.xlabel('Classes de lésions cutanées', fontsize=12, fontweight='bold')
    plt.ylabel('Nombre d\'images', fontsize=12, fontweight='bold')
    plt.title('Distribution des classes dans HAM10000', fontsize=14, fontweight='bold')
    plt.xticks(range(len(class_counts)), labels, rotation=45, ha='right')
    plt.grid(axis='y', alpha=0.3)
    
    # Ajouter les valeurs au-dessus des barres
    for i, bar in enumerate(bars):
        height = bar.get_height()
        plt.text(bar.get_x() + bar.get_width()/2., height,
                f'{int(height)}',
                ha='center', va='bottom', fontsize=10, fontweight='bold')
    
    plt.tight_layout()
    
    # Sauvegarder
    output_path = "data/processed/class_distribution.png"
    os.makedirs("data/processed", exist_ok=True)
    plt.savefig(output_path, dpi=100, bbox_inches='tight')
    print(f"✅ Graphique sauvegardé: {output_path}\n")
    
    plt.close()

def check_images(df):
    """Vérifie quelques images et affiche leurs caractéristiques"""
    print("=" * 70)
    print("🖼️  VÉRIFICATION DES IMAGES")
    print("=" * 70)
    
    # Prendre 5 images aléatoires
    sample_ids = df.sample(5)['image_id'].values
    
    print(f"\nVérification de {len(sample_ids)} images aléatoires:")
    
    sizes = []
    modes = []
    
    for image_id in sample_ids:
        # Chercher l'image dans les deux dossiers
        image_path_1 = IMAGES_DIR_1 / f"{image_id}.jpg"
        image_path_2 = IMAGES_DIR_2 / f"{image_id}.jpg"
        
        if image_path_1.exists():
            image_path = image_path_1
        elif image_path_2.exists():
            image_path = image_path_2
        else:
            print(f"  ❌ Image non trouvée: {image_id}")
            continue
        
        try:
            img = Image.open(image_path)
            sizes.append(img.size)
            modes.append(img.mode)
            print(f"  ✅ {image_id}.jpg - Taille: {img.size}, Mode: {img.mode}")
        except Exception as e:
            print(f"  ❌ Erreur lors de l'ouverture de {image_id}: {e}")
    
    if sizes:
        print(f"\nRésumé:")
        print(f"  Tailles d'images trouvées: {set(sizes)}")
        print(f"  Modes d'images trouvés: {set(modes)}")
    print()

def display_sample_images(df):
    """Affiche un échantillon d'images pour chaque classe"""
    print("=" * 70)
    print("🎨 GÉNÉRATION D'ÉCHANTILLONS D'IMAGES")
    print("=" * 70)
    
    # Prendre 1 image par classe
    fig, axes = plt.subplots(2, 4, figsize=(16, 8))
    axes = axes.flatten()
    
    for idx, (class_code, class_name) in enumerate(CLASS_NAMES.items()):
        if idx >= len(axes):
            break
        
        # Trouver une image de cette classe
        sample = df[df['dx'] == class_code].sample(1)
        if len(sample) == 0:
            continue
        
        image_id = sample.iloc[0]['image_id']
        
        # Chercher l'image
        image_path_1 = IMAGES_DIR_1 / f"{image_id}.jpg"
        image_path_2 = IMAGES_DIR_2 / f"{image_id}.jpg"
        
        if image_path_1.exists():
            image_path = image_path_1
        elif image_path_2.exists():
            image_path = image_path_2
        else:
            axes[idx].text(0.5, 0.5, 'Image non trouvée', 
                          ha='center', va='center')
            axes[idx].set_title(class_name)
            axes[idx].axis('off')
            continue
        
        try:
            img = Image.open(image_path)
            axes[idx].imshow(img)
            axes[idx].set_title(f"{class_name}\n({class_code})", fontsize=10, fontweight='bold')
            axes[idx].axis('off')
        except Exception as e:
            axes[idx].text(0.5, 0.5, f'Erreur: {str(e)}', 
                          ha='center', va='center', fontsize=8)
            axes[idx].set_title(class_name)
            axes[idx].axis('off')
    
    # Masquer le dernier subplot (il y a 7 classes mais 8 subplots)
    axes[-1].axis('off')
    
    plt.suptitle('Exemples d\'images par classe - HAM10000', 
                 fontsize=14, fontweight='bold', y=0.98)
    plt.tight_layout()
    
    # Sauvegarder
    output_path = "data/processed/sample_images.png"
    plt.savefig(output_path, dpi=100, bbox_inches='tight')
    print(f"✅ Échantillons sauvegardés: {output_path}\n")
    
    plt.close()

def analyze_metadata_features(df):
    """Analyse les autres features des métadonnées"""
    print("=" * 70)
    print("🔍 ANALYSE DES AUTRES FEATURES")
    print("=" * 70)
    
    # Analyse de l'âge
    if 'age' in df.columns:
        print(f"\n📊 Distribution de l'âge:")
        print(f"  Âge moyen: {df['age'].mean():.1f} ans")
        print(f"  Âge médian: {df['age'].median():.1f} ans")
        print(f"  Âge min: {df['age'].min():.0f} ans")
        print(f"  Âge max: {df['age'].max():.0f} ans")
        print(f"  Valeurs manquantes: {df['age'].isnull().sum()}")
    
    # Analyse du sexe
    if 'sex' in df.columns:
        print(f"\n👥 Distribution par sexe:")
        sex_counts = df['sex'].value_counts()
        for sex, count in sex_counts.items():
            percentage = (count / len(df)) * 100
            print(f"  {sex}: {count} ({percentage:.1f}%)")
        print(f"  Valeurs manquantes: {df['sex'].isnull().sum()}")
    
    # Analyse de la localisation
    if 'localization' in df.columns:
        print(f"\n📍 Localisation des lésions (Top 10):")
        loc_counts = df['localization'].value_counts().head(10)
        for loc, count in loc_counts.items():
            percentage = (count / len(df)) * 100
            print(f"  {loc}: {count} ({percentage:.1f}%)")
    
    print()

def main():
    """Fonction principale"""
    print("\n" + "=" * 70)
    print("🔬 EXPLORATION DU DATASET HAM10000")
    print("=" * 70 + "\n")
    
    # Vérifier que les fichiers existent
    if not METADATA_FILE.exists():
        print(f"❌ Erreur: Fichier métadonnées non trouvé: {METADATA_FILE}")
        return
    
    if not IMAGES_DIR_1.exists() and not IMAGES_DIR_2.exists():
        print(f"❌ Erreur: Dossiers d'images non trouvés")
        return
    
    # Charger et analyser
    df = load_metadata()
    display_basic_info(df)
    class_counts = analyze_class_distribution(df)
    plot_class_distribution(class_counts)
    check_images(df)
    display_sample_images(df)
    analyze_metadata_features(df)
    
    print("=" * 70)
    print("✅ EXPLORATION TERMINÉE")
    print("=" * 70)
    print("\nFichiers générés:")
    print("  - data/processed/class_distribution.png")
    print("  - data/processed/sample_images.png")
    print("\n💡 Prochaine étape: Prétraitement des données\n")

if __name__ == "__main__":
    main()
