"""
Script d'entraînement du modèle CNN pour HAM10000
- Architecture: MobileNetV2 + Custom Head
- Data Augmentation
- Class Weights
- Callbacks avancés
"""

import os
import json
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path
from datetime import datetime

import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers, models, callbacks
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.applications import MobileNetV2
from sklearn.metrics import classification_report, confusion_matrix

# Configuration GPU/CPU
print("=" * 70)
print("🖥️  CONFIGURATION TENSORFLOW")
print("=" * 70)
print(f"TensorFlow version: {tf.__version__}")
print(f"Keras version: {keras.__version__}")
print(f"GPU disponibles: {tf.config.list_physical_devices('GPU')}")
print(f"Mode: {'GPU' if tf.config.list_physical_devices('GPU') else 'CPU'}")
print()

# Seed pour reproductibilité
SEED = 42
np.random.seed(SEED)
tf.random.set_seed(SEED)

# Chemins
PROCESSED_DIR = Path("data/processed")
MODELS_DIR = Path("models")
MODELS_DIR.mkdir(exist_ok=True)

# Hyperparamètres
IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 50
LEARNING_RATE = 0.001
NUM_CLASSES = 7

# Charger les métadonnées
with open(PROCESSED_DIR / "dataset_metadata.json", 'r', encoding='utf-8') as f:
    metadata = json.load(f)

CLASS_WEIGHTS = {int(k): v for k, v in metadata['class_weights'].items()}
CLASS_NAMES = list(metadata['class_mapping']['class_names'].values())

print("=" * 70)
print("📊 CONFIGURATION DU MODÈLE")
print("=" * 70)
print(f"Taille des images: {IMG_SIZE}")
print(f"Batch size: {BATCH_SIZE}")
print(f"Époques max: {EPOCHS}")
print(f"Learning rate: {LEARNING_RATE}")
print(f"Nombre de classes: {NUM_CLASSES}")
print(f"Classes: {CLASS_NAMES}")
print()

def create_data_generators():
    """Crée les générateurs de données avec augmentation"""
    print("=" * 70)
    print("🔄 CRÉATION DES GÉNÉRATEURS DE DONNÉES")
    print("=" * 70)
    
    # Générateur pour Training avec Data Augmentation
    train_datagen = ImageDataGenerator(
        rescale=1./255,
        rotation_range=20,
        width_shift_range=0.2,
        height_shift_range=0.2,
        shear_range=0.2,
        zoom_range=0.2,
        horizontal_flip=True,
        vertical_flip=True,
        fill_mode='nearest'
    )
    
    # Générateurs pour Validation et Test (seulement normalisation)
    val_test_datagen = ImageDataGenerator(rescale=1./255)
    
    # Créer les générateurs
    train_generator = train_datagen.flow_from_directory(
        PROCESSED_DIR / 'train',
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        shuffle=True,
        seed=SEED
    )
    
    val_generator = val_test_datagen.flow_from_directory(
        PROCESSED_DIR / 'val',
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        shuffle=False,
        seed=SEED
    )
    
    test_generator = val_test_datagen.flow_from_directory(
        PROCESSED_DIR / 'test',
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        shuffle=False,
        seed=SEED
    )
    
    print(f"\n✅ Générateurs créés:")
    print(f"  Training samples: {train_generator.samples}")
    print(f"  Validation samples: {val_generator.samples}")
    print(f"  Test samples: {test_generator.samples}")
    print(f"  Classes détectées: {list(train_generator.class_indices.keys())}")
    print()
    
    return train_generator, val_generator, test_generator

def create_model():
    """Crée le modèle CNN avec MobileNetV2"""
    print("=" * 70)
    print("🏗️  CRÉATION DU MODÈLE")
    print("=" * 70)
    
    # Charger MobileNetV2 pré-entraîné (sans le top)
    base_model = MobileNetV2(
        input_shape=(*IMG_SIZE, 3),
        include_top=False,
        weights='imagenet'
    )
    
    # Geler les couches du base model au début
    base_model.trainable = False
    
    # Créer le modèle complet
    model = models.Sequential([
        base_model,
        layers.GlobalAveragePooling2D(),
        layers.BatchNormalization(),
        layers.Dropout(0.5),
        layers.Dense(256, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.3),
        layers.Dense(128, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.2),
        layers.Dense(NUM_CLASSES, activation='softmax', name='output')
    ], name='SkinCancer_MobileNetV2')
    
    print(f"\n✅ Modèle créé:")
    print(f"  Base: MobileNetV2 (ImageNet)")
    print(f"  Base trainable: {base_model.trainable}")
    print(f"  Architecture complète:")
    model.summary()
    print()
    
    return model, base_model

def compile_model(model):
    """Compile le modèle"""
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=LEARNING_RATE),
        loss='categorical_crossentropy',
        metrics=['accuracy', keras.metrics.AUC(name='auc'), 
                 keras.metrics.Precision(name='precision'),
                 keras.metrics.Recall(name='recall')]
    )
    print("✅ Modèle compilé avec Adam optimizer\n")

def create_callbacks(model_name):
    """Crée les callbacks pour l'entraînement"""
    print("=" * 70)
    print("📞 CRÉATION DES CALLBACKS")
    print("=" * 70)
    
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    model_path = MODELS_DIR / f"{model_name}_{timestamp}.keras"
    logs_dir = MODELS_DIR / "logs" / timestamp
    
    callback_list = [
        # Sauvegarder le meilleur modèle
        callbacks.ModelCheckpoint(
            filepath=str(model_path),
            monitor='val_accuracy',
            mode='max',
            save_best_only=True,
            verbose=1
        ),
        
        # Early stopping
        callbacks.EarlyStopping(
            monitor='val_loss',
            patience=10,
            restore_best_weights=True,
            verbose=1
        ),
        
        # Réduire le learning rate si plateau
        callbacks.ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=5,
            min_lr=1e-7,
            verbose=1
        ),
        
        # TensorBoard
        callbacks.TensorBoard(
            log_dir=str(logs_dir),
            histogram_freq=1
        ),
        
        # CSV Logger
        callbacks.CSVLogger(
            filename=str(MODELS_DIR / f"training_log_{timestamp}.csv"),
            separator=',',
            append=False
        )
    ]
    
    print(f"\n✅ Callbacks créés:")
    print(f"  ModelCheckpoint: {model_path}")
    print(f"  EarlyStopping: patience=10")
    print(f"  ReduceLROnPlateau: patience=5, factor=0.5")
    print(f"  TensorBoard: {logs_dir}")
    print()
    
    return callback_list, model_path

def train_model(model, train_gen, val_gen, callback_list):
    """Entraîne le modèle"""
    print("=" * 70)
    print("🚀 DÉBUT DE L'ENTRAÎNEMENT")
    print("=" * 70)
    print(f"⏰ Début: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    history = model.fit(
        train_gen,
        validation_data=val_gen,
        epochs=EPOCHS,
        class_weight=CLASS_WEIGHTS,
        callbacks=callback_list,
        verbose=1
    )
    
    print()
    print(f"✅ Entraînement terminé")
    print(f"⏰ Fin: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    return history

def plot_training_history(history, save_path):
    """Visualise l'historique d'entraînement"""
    print("=" * 70)
    print("📊 GÉNÉRATION DES GRAPHIQUES")
    print("=" * 70)
    
    fig, axes = plt.subplots(2, 2, figsize=(15, 12))
    
    # Accuracy
    axes[0, 0].plot(history.history['accuracy'], label='Train', linewidth=2)
    axes[0, 0].plot(history.history['val_accuracy'], label='Validation', linewidth=2)
    axes[0, 0].set_title('Model Accuracy', fontsize=14, fontweight='bold')
    axes[0, 0].set_xlabel('Epoch')
    axes[0, 0].set_ylabel('Accuracy')
    axes[0, 0].legend()
    axes[0, 0].grid(alpha=0.3)
    
    # Loss
    axes[0, 1].plot(history.history['loss'], label='Train', linewidth=2)
    axes[0, 1].plot(history.history['val_loss'], label='Validation', linewidth=2)
    axes[0, 1].set_title('Model Loss', fontsize=14, fontweight='bold')
    axes[0, 1].set_xlabel('Epoch')
    axes[0, 1].set_ylabel('Loss')
    axes[0, 1].legend()
    axes[0, 1].grid(alpha=0.3)
    
    # AUC
    if 'auc' in history.history:
        axes[1, 0].plot(history.history['auc'], label='Train', linewidth=2)
        axes[1, 0].plot(history.history['val_auc'], label='Validation', linewidth=2)
        axes[1, 0].set_title('Model AUC', fontsize=14, fontweight='bold')
        axes[1, 0].set_xlabel('Epoch')
        axes[1, 0].set_ylabel('AUC')
        axes[1, 0].legend()
        axes[1, 0].grid(alpha=0.3)
    
    # Learning Rate
    if 'lr' in history.history:
        axes[1, 1].plot(history.history['lr'], linewidth=2, color='orange')
        axes[1, 1].set_title('Learning Rate', fontsize=14, fontweight='bold')
        axes[1, 1].set_xlabel('Epoch')
        axes[1, 1].set_ylabel('Learning Rate')
        axes[1, 1].set_yscale('log')
        axes[1, 1].grid(alpha=0.3)
    else:
        axes[1, 1].axis('off')
    
    plt.tight_layout()
    plt.savefig(save_path, dpi=100, bbox_inches='tight')
    print(f"✅ Graphiques sauvegardés: {save_path}\n")
    plt.close()

def evaluate_model(model, test_gen):
    """Évalue le modèle sur le test set"""
    print("=" * 70)
    print("📊 ÉVALUATION SUR LE TEST SET")
    print("=" * 70)
    
    # Évaluation
    test_loss, test_acc, test_auc, test_precision, test_recall = model.evaluate(
        test_gen,
        verbose=1
    )
    
    print(f"\n✅ Résultats sur Test Set:")
    print(f"  Loss: {test_loss:.4f}")
    print(f"  Accuracy: {test_acc:.4f}")
    print(f"  AUC: {test_auc:.4f}")
    print(f"  Precision: {test_precision:.4f}")
    print(f"  Recall: {test_recall:.4f}")
    print()
    
    # Prédictions
    print("🔮 Génération des prédictions...")
    y_pred_probs = model.predict(test_gen, verbose=1)
    y_pred = np.argmax(y_pred_probs, axis=1)
    y_true = test_gen.classes
    
    # Classification report
    print("\n📋 Classification Report:")
    print(classification_report(
        y_true, 
        y_pred, 
        target_names=CLASS_NAMES,
        digits=4
    ))
    
    # Confusion matrix
    cm = confusion_matrix(y_true, y_pred)
    
    # Visualiser la matrice de confusion
    plt.figure(figsize=(12, 10))
    sns.heatmap(
        cm, 
        annot=True, 
        fmt='d', 
        cmap='Blues',
        xticklabels=CLASS_NAMES,
        yticklabels=CLASS_NAMES,
        cbar_kws={'label': 'Count'}
    )
    plt.title('Confusion Matrix - Test Set', fontsize=14, fontweight='bold')
    plt.ylabel('True Label')
    plt.xlabel('Predicted Label')
    plt.xticks(rotation=45, ha='right')
    plt.yticks(rotation=0)
    plt.tight_layout()
    
    cm_path = MODELS_DIR / "confusion_matrix.png"
    plt.savefig(cm_path, dpi=100, bbox_inches='tight')
    print(f"\n✅ Matrice de confusion sauvegardée: {cm_path}\n")
    plt.close()
    
    return test_acc, test_auc, y_pred, y_true

def save_training_summary(history, test_acc, test_auc, model_path):
    """Sauvegarde un résumé de l'entraînement"""
    summary = {
        'model_path': str(model_path),
        'timestamp': datetime.now().isoformat(),
        'hyperparameters': {
            'img_size': IMG_SIZE,
            'batch_size': BATCH_SIZE,
            'epochs': EPOCHS,
            'learning_rate': LEARNING_RATE,
            'num_classes': NUM_CLASSES
        },
        'final_metrics': {
            'train_accuracy': float(history.history['accuracy'][-1]),
            'val_accuracy': float(history.history['val_accuracy'][-1]),
            'test_accuracy': float(test_acc),
            'train_loss': float(history.history['loss'][-1]),
            'val_loss': float(history.history['val_loss'][-1]),
            'test_auc': float(test_auc)
        },
        'best_epoch': int(np.argmax(history.history['val_accuracy'])) + 1,
        'total_epochs': len(history.history['accuracy'])
    }
    
    summary_path = MODELS_DIR / "training_summary.json"
    with open(summary_path, 'w', encoding='utf-8') as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Résumé sauvegardé: {summary_path}\n")

def main():
    """Fonction principale"""
    print("\n" + "=" * 70)
    print("🧠 ENTRAÎNEMENT DU MODÈLE CNN - HAM10000")
    print("=" * 70 + "\n")
    
    # 1. Créer les générateurs de données
    train_gen, val_gen, test_gen = create_data_generators()
    
    # 2. Créer le modèle
    model, base_model = create_model()
    
    # 3. Compiler le modèle
    compile_model(model)
    
    # 4. Créer les callbacks
    callback_list, model_path = create_callbacks("skincancer_model")
    
    # 5. Entraîner le modèle
    history = train_model(model, train_gen, val_gen, callback_list)
    
    # 6. Visualiser l'historique
    plot_training_history(history, MODELS_DIR / "training_history.png")
    
    # 7. Évaluer sur le test set
    test_acc, test_auc, y_pred, y_true = evaluate_model(model, test_gen)
    
    # 8. Sauvegarder le résumé
    save_training_summary(history, test_acc, test_auc, model_path)
    
    # Résumé final
    print("=" * 70)
    print("✅ ENTRAÎNEMENT TERMINÉ AVEC SUCCÈS")
    print("=" * 70)
    print(f"\n📊 Résultats finaux:")
    print(f"  Best Val Accuracy: {max(history.history['val_accuracy']):.4f}")
    print(f"  Test Accuracy: {test_acc:.4f}")
    print(f"  Test AUC: {test_auc:.4f}")
    print(f"\n💾 Modèle sauvegardé: {model_path}")
    print(f"\n💡 Prochaine étape: Créer l'API Flask\n")

if __name__ == "__main__":
    main()
