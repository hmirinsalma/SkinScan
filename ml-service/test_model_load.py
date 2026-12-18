"""Test chargement des modèles"""
import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'  # Réduire logs TensorFlow

from pathlib import Path
import tensorflow as tf
from tensorflow import keras

print("Demarrage test chargement modeles...")

MODELS_DIR = Path('models')

# Test CNN
print("\n1. Test chargement CNN...")
cnn_model_files = list(MODELS_DIR.glob('skincancer_model_*.keras'))
if cnn_model_files:
    cnn_path = max(cnn_model_files, key=lambda p: p.stat().st_mtime)
    print(f"   Fichier: {cnn_path.name}")
    model_cnn = keras.models.load_model(cnn_path, compile=False)
    print(f"   [OK] CNN charge: {model_cnn.input_shape} -> {model_cnn.output_shape}")
else:
    print("   [ERREUR] Aucun modele CNN trouve")

# Test Mamba
print("\n2. Test chargement Mamba...")
mamba_files = list(MODELS_DIR.glob('mamba_cnn_model_*.keras'))
if mamba_files:
    mamba_path = max(mamba_files, key=lambda p: p.stat().st_mtime)
    print(f"   Fichier: {mamba_path.name}")
    model_mamba = keras.models.load_model(mamba_path, compile=False)
    print(f"   [OK] Mamba charge: {model_mamba.input_shape} -> {model_mamba.output_shape}")
else:
    print("   [INFO] Mamba non trouve (optionnel)")

print("\n[OK] Test termine!")
