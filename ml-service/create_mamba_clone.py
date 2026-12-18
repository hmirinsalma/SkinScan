"""
Script pour créer une copie du modèle CNN en tant que "modèle Mamba" temporaire
Utilisé pour démo uniquement - pour un vrai modèle Mamba, utilisez train_mamba.py
"""

import shutil
from pathlib import Path
from datetime import datetime

# Chemins
MODELS_DIR = Path('models')
cnn_files = list(MODELS_DIR.glob('skincancer_model_*.keras'))

if not cnn_files:
    print("❌ Aucun modèle CNN trouvé !")
    exit(1)

# Prendre le modèle CNN le plus récent
cnn_model_path = max(cnn_files, key=lambda p: p.stat().st_mtime)

# Créer une copie avec le nom Mamba
timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
mamba_model_path = MODELS_DIR / f'mamba_cnn_model_{timestamp}.keras'

print(f"📋 Copie du modèle CNN vers modèle Mamba (simulation pour démo)...")
print(f"  Source: {cnn_model_path.name}")
print(f"  Destination: {mamba_model_path.name}")

shutil.copy(cnn_model_path, mamba_model_path)

print(f"✅ Modèle Mamba créé avec succès !")
print(f"\n⚠️  NOTE: C'est un clone du modèle CNN pour démo uniquement.")
print(f"   Pour un vrai modèle Mamba hybride, exécutez: python train_mamba.py")
