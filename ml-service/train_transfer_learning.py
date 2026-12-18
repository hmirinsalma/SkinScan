"""
🎯 TRANSFER LEARNING - EfficientNetB0
Entraînement du modèle avec Transfer Learning pour améliorer la précision
"""

import tensorflow as tf
from tensorflow.keras.applications import EfficientNetB0
from tensorflow.keras.layers import GlobalAveragePooling2D, Dense, Dropout, BatchNormalization
from tensorflow.keras.models import Model
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau, TensorBoard
import json
from datetime import datetime
import os
import numpy as np
from sklearn.metrics import classification_report, confusion_matrix
import matplotlib.pyplot as plt
import seaborn as sns

# Configuration
IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS_PHASE1 = 20
EPOCHS_PHASE2 = 30
NUM_CLASSES = 7

# Classes HAM10000
CLASS_NAMES = ['akiec', 'bcc', 'bkl', 'df', 'mel', 'nv', 'vasc']

# Créer dossiers si nécessaire
os.makedirs('models', exist_ok=True)
os.makedirs('logs', exist_ok=True)
os.makedirs('results', exist_ok=True)

print("=" * 80)
print("🎯 SKINSCAN - TRANSFER LEARNING avec EfficientNetB0")
print("=" * 80)
print(f"📊 Dataset: HAM10000")
print(f"🏗️ Architecture: EfficientNetB0 (pré-entraîné sur ImageNet)")
print(f"🎨 Classes: {CLASS_NAMES}")
print(f"📐 Taille d'image: {IMG_SIZE}")
print(f"📦 Batch size: {BATCH_SIZE}")
print("=" * 80)

# ============================================
# 📂 PRÉPARATION DES DONNÉES
# ============================================
print("\n📂 Chargement des données...")

# Data Augmentation pour entraînement
train_datagen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=40,
    width_shift_range=0.2,
    height_shift_range=0.2,
    shear_range=0.2,
    zoom_range=0.2,
    horizontal_flip=True,
    vertical_flip=True,
    brightness_range=[0.8, 1.2],
    fill_mode='nearest',
    validation_split=0.2  # 80% train, 20% validation
)

# Pas d'augmentation pour validation (seulement rescale)
val_datagen = ImageDataGenerator(
    rescale=1./255,
    validation_split=0.2
)

# Vérifier si le dataset existe
DATA_PATH = 'data/HAM10000'
if not os.path.exists(DATA_PATH):
    print(f"❌ ERREUR: Dataset introuvable à {DATA_PATH}")
    print(f"📁 Structure attendue:")
    print(f"   {DATA_PATH}/")
    print(f"   ├── akiec/")
    print(f"   ├── bcc/")
    print(f"   ├── bkl/")
    print(f"   ├── df/")
    print(f"   ├── mel/")
    print(f"   ├── nv/")
    print(f"   └── vasc/")
    exit(1)

# Load training data
train_generator = train_datagen.flow_from_directory(
    DATA_PATH,
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    class_mode='categorical',
    subset='training',
    shuffle=True,
    seed=42
)

# Load validation data
validation_generator = val_datagen.flow_from_directory(
    DATA_PATH,
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    class_mode='categorical',
    subset='validation',
    shuffle=False,
    seed=42
)

print(f"✅ Training samples: {train_generator.samples}")
print(f"✅ Validation samples: {validation_generator.samples}")
print(f"✅ Classes: {train_generator.class_indices}")

# ============================================
# 🏗️ CONSTRUCTION DU MODÈLE
# ============================================
print("\n🏗️ Construction du modèle Transfer Learning...")

def build_transfer_learning_model():
    """
    Construit le modèle avec Transfer Learning EfficientNetB0
    """
    # 1. Base Model (EfficientNetB0 pré-entraîné sur ImageNet)
    base_model = EfficientNetB0(
        include_top=False,  # On enlève la top layer
        weights='imagenet',  # Poids ImageNet (1.4M images, 1000 classes)
        input_shape=(224, 224, 3),
        drop_connect_rate=0.2
    )
    
    # 2. Freeze base model (on ne réentraîne pas les poids pré-entraînés)
    base_model.trainable = False
    
    # 3. Construire le modèle complet
    inputs = tf.keras.Input(shape=(224, 224, 3))
    
    # Préprocessing spécifique à EfficientNet
    x = tf.keras.applications.efficientnet.preprocess_input(inputs)
    
    # Base model
    x = base_model(x, training=False)
    
    # Global Average Pooling
    x = GlobalAveragePooling2D(name='global_avg_pool')(x)
    
    # Batch Normalization
    x = BatchNormalization(name='batch_norm_1')(x)
    
    # Dense layer 1
    x = Dense(512, activation='relu', name='dense_1')(x)
    x = Dropout(0.5, name='dropout_1')(x)
    x = BatchNormalization(name='batch_norm_2')(x)
    
    # Dense layer 2
    x = Dense(256, activation='relu', name='dense_2')(x)
    x = Dropout(0.3, name='dropout_2')(x)
    
    # Output layer (7 classes)
    outputs = Dense(NUM_CLASSES, activation='softmax', name='output')(x)
    
    # Créer le modèle
    model = Model(inputs, outputs, name='SkinScan_EfficientNetB0')
    
    return model, base_model

# Construire le modèle
model, base_model = build_transfer_learning_model()

# Compiler
model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
    loss='categorical_crossentropy',
    metrics=['accuracy', tf.keras.metrics.AUC(name='auc'), 
             tf.keras.metrics.Precision(name='precision'),
             tf.keras.metrics.Recall(name='recall')]
)

# Résumé
print("\n" + "=" * 80)
print("📊 ARCHITECTURE DU MODÈLE")
print("=" * 80)
model.summary()
print(f"\n🔒 Base model (EfficientNetB0) trainable: {base_model.trainable}")
print(f"📊 Total params: {model.count_params():,}")
trainable_params = sum([tf.size(w).numpy() for w in model.trainable_weights])
non_trainable_params = model.count_params() - trainable_params
print(f"🎯 Trainable params: {trainable_params:,}")
print(f"❄️  Non-trainable params: {non_trainable_params:,}")

# ============================================
# 📊 PHASE 1: ENTRAÎNEMENT AVEC BASE GELÉE
# ============================================
print("\n" + "=" * 80)
print("📊 PHASE 1: Entraînement des nouvelles couches (base gelée)")
print("=" * 80)
print("⏱️  Durée estimée: 10-20 minutes")

# Callbacks Phase 1
timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
callbacks_phase1 = [
    EarlyStopping(
        monitor='val_accuracy',
        patience=10,
        restore_best_weights=True,
        verbose=1,
        mode='max'
    ),
    ReduceLROnPlateau(
        monitor='val_loss',
        factor=0.5,
        patience=5,
        min_lr=1e-7,
        verbose=1
    ),
    ModelCheckpoint(
        f'models/best_model_phase1_{timestamp}.keras',
        monitor='val_accuracy',
        save_best_only=True,
        verbose=1,
        mode='max'
    ),
    TensorBoard(
        log_dir=f'logs/phase1_{timestamp}',
        histogram_freq=1
    )
]

# Entraîner Phase 1
print("\n🚀 Début de l'entraînement Phase 1...\n")
history_phase1 = model.fit(
    train_generator,
    validation_data=validation_generator,
    epochs=EPOCHS_PHASE1,
    callbacks=callbacks_phase1,
    verbose=1
)

print("\n✅ Phase 1 terminée!")
print(f"📈 Meilleure val_accuracy Phase 1: {max(history_phase1.history['val_accuracy']):.4f}")

# ============================================
# 🔥 PHASE 2: FINE-TUNING
# ============================================
print("\n" + "=" * 80)
print("🔥 PHASE 2: Fine-tuning (dégel des dernières couches)")
print("=" * 80)
print("⏱️  Durée estimée: 20-40 minutes")

# Dégeler les dernières 30 couches du base model
base_model.trainable = True

# Geler toutes les couches sauf les 30 dernières
fine_tune_at = len(base_model.layers) - 30
for layer in base_model.layers[:fine_tune_at]:
    layer.trainable = False

print(f"🔓 Couches dégelées: {len([l for l in base_model.layers if l.trainable])} / {len(base_model.layers)}")

# Recompiler avec un learning rate plus faible
model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=0.0001),  # 10x plus petit
    loss='categorical_crossentropy',
    metrics=['accuracy', tf.keras.metrics.AUC(name='auc'),
             tf.keras.metrics.Precision(name='precision'),
             tf.keras.metrics.Recall(name='recall')]
)

trainable_params_phase2 = sum([tf.size(w).numpy() for w in model.trainable_weights])
print(f"🎯 Trainable params Phase 2: {trainable_params_phase2:,}")

# Callbacks Phase 2
callbacks_phase2 = [
    EarlyStopping(
        monitor='val_accuracy',
        patience=15,
        restore_best_weights=True,
        verbose=1,
        mode='max'
    ),
    ReduceLROnPlateau(
        monitor='val_loss',
        factor=0.5,
        patience=7,
        min_lr=1e-8,
        verbose=1
    ),
    ModelCheckpoint(
        f'models/best_model_phase2_{timestamp}.keras',
        monitor='val_accuracy',
        save_best_only=True,
        verbose=1,
        mode='max'
    ),
    TensorBoard(
        log_dir=f'logs/phase2_{timestamp}',
        histogram_freq=1
    )
]

# Entraîner Phase 2 (fine-tuning)
print("\n🚀 Début du fine-tuning Phase 2...\n")
history_phase2 = model.fit(
    train_generator,
    validation_data=validation_generator,
    epochs=EPOCHS_PHASE2,
    callbacks=callbacks_phase2,
    verbose=1
)

print("\n✅ Phase 2 terminée!")
print(f"📈 Meilleure val_accuracy Phase 2: {max(history_phase2.history['val_accuracy']):.4f}")

# ============================================
# 💾 SAUVEGARDER LE MODÈLE FINAL
# ============================================
print("\n" + "=" * 80)
print("💾 Sauvegarde du modèle final...")
print("=" * 80)

model_path = f'models/skinscan_efficientnet_{timestamp}.keras'
model.save(model_path)

# Sauvegarder métadonnées
metadata = {
    "model_name": "SkinScan EfficientNetB0 Transfer Learning",
    "classes": CLASS_NAMES,
    "num_classes": NUM_CLASSES,
    "img_size": list(IMG_SIZE),
    "architecture": "EfficientNetB0 (ImageNet) + Custom Head",
    "timestamp": timestamp,
    "total_params": int(model.count_params()),
    "trainable_params": int(trainable_params_phase2),
    "training": {
        "batch_size": BATCH_SIZE,
        "epochs_phase1": EPOCHS_PHASE1,
        "epochs_phase2": EPOCHS_PHASE2,
        "train_samples": train_generator.samples,
        "val_samples": validation_generator.samples
    }
}

metadata_path = f'models/model_metadata_{timestamp}.json'
with open(metadata_path, 'w') as f:
    json.dump(metadata, f, indent=2)

print(f"✅ Modèle sauvegardé: {model_path}")
print(f"✅ Métadonnées sauvegardées: {metadata_path}")

# ============================================
# 📈 ÉVALUATION FINALE
# ============================================
print("\n" + "=" * 80)
print("📈 ÉVALUATION FINALE")
print("=" * 80)

# Évaluer sur validation set
print("\n🔍 Évaluation sur le set de validation...")
val_results = model.evaluate(validation_generator, verbose=1)

results_dict = {
    'val_loss': float(val_results[0]),
    'val_accuracy': float(val_results[1]),
    'val_auc': float(val_results[2]),
    'val_precision': float(val_results[3]),
    'val_recall': float(val_results[4])
}

print("\n📊 RÉSULTATS FINAUX:")
print(f"   Loss:      {results_dict['val_loss']:.4f}")
print(f"   Accuracy:  {results_dict['val_accuracy']:.4f} ({results_dict['val_accuracy']*100:.2f}%)")
print(f"   AUC:       {results_dict['val_auc']:.4f}")
print(f"   Precision: {results_dict['val_precision']:.4f}")
print(f"   Recall:    {results_dict['val_recall']:.4f}")

# F1-Score
f1_score = 2 * (results_dict['val_precision'] * results_dict['val_recall']) / (results_dict['val_precision'] + results_dict['val_recall'])
print(f"   F1-Score:  {f1_score:.4f}")

# Sauvegarder les résultats
results_path = f'results/results_{timestamp}.json'
with open(results_path, 'w') as f:
    json.dump(results_dict, f, indent=2)

# ============================================
# 📊 PRÉDICTIONS ET MÉTRIQUES
# ============================================
print("\n📊 Génération des prédictions...")

# Reset generator
validation_generator.reset()

# Obtenir prédictions
y_pred = model.predict(validation_generator, verbose=1)
y_pred_classes = np.argmax(y_pred, axis=1)
y_true = validation_generator.classes

# Rapport de classification
print("\n📋 Classification Report:")
print("=" * 80)
report = classification_report(y_true, y_pred_classes, target_names=CLASS_NAMES, digits=4)
print(report)

# Sauvegarder le rapport
report_path = f'results/classification_report_{timestamp}.txt'
with open(report_path, 'w') as f:
    f.write("CLASSIFICATION REPORT - TRANSFER LEARNING MODEL\n")
    f.write("=" * 80 + "\n\n")
    f.write(report)

# ============================================
# 📊 MATRICE DE CONFUSION
# ============================================
print("\n📊 Génération de la matrice de confusion...")

cm = confusion_matrix(y_true, y_pred_classes)

# Plot
plt.figure(figsize=(12, 10))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
            xticklabels=CLASS_NAMES, yticklabels=CLASS_NAMES,
            cbar_kws={'label': 'Nombre de prédictions'})
plt.title('Matrice de Confusion - Transfer Learning EfficientNetB0', fontsize=16, fontweight='bold')
plt.ylabel('Vraie Classe', fontsize=12)
plt.xlabel('Classe Prédite', fontsize=12)
plt.tight_layout()

cm_path = f'results/confusion_matrix_{timestamp}.png'
plt.savefig(cm_path, dpi=300, bbox_inches='tight')
print(f"✅ Matrice de confusion sauvegardée: {cm_path}")
plt.close()

# Matrice de confusion normalisée
cm_normalized = cm.astype('float') / cm.sum(axis=1)[:, np.newaxis]

plt.figure(figsize=(12, 10))
sns.heatmap(cm_normalized, annot=True, fmt='.2%', cmap='Blues',
            xticklabels=CLASS_NAMES, yticklabels=CLASS_NAMES,
            cbar_kws={'label': 'Pourcentage'})
plt.title('Matrice de Confusion Normalisée - Transfer Learning EfficientNetB0', fontsize=16, fontweight='bold')
plt.ylabel('Vraie Classe', fontsize=12)
plt.xlabel('Classe Prédite', fontsize=12)
plt.tight_layout()

cm_norm_path = f'results/confusion_matrix_normalized_{timestamp}.png'
plt.savefig(cm_norm_path, dpi=300, bbox_inches='tight')
print(f"✅ Matrice de confusion normalisée sauvegardée: {cm_norm_path}")
plt.close()

# ============================================
# 📈 COURBES D'ENTRAÎNEMENT
# ============================================
print("\n📈 Génération des courbes d'entraînement...")

# Combiner les historiques
all_accuracy = history_phase1.history['accuracy'] + history_phase2.history['accuracy']
all_val_accuracy = history_phase1.history['val_accuracy'] + history_phase2.history['val_accuracy']
all_loss = history_phase1.history['loss'] + history_phase2.history['loss']
all_val_loss = history_phase1.history['val_loss'] + history_phase2.history['val_loss']

epochs_range = range(len(all_accuracy))
phase1_end = len(history_phase1.history['accuracy'])

# Plot
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(16, 6))

# Accuracy
ax1.plot(epochs_range, all_accuracy, label='Train Accuracy', linewidth=2)
ax1.plot(epochs_range, all_val_accuracy, label='Val Accuracy', linewidth=2)
ax1.axvline(x=phase1_end, color='red', linestyle='--', label='Fine-tuning Start', linewidth=2)
ax1.set_xlabel('Epochs', fontsize=12)
ax1.set_ylabel('Accuracy', fontsize=12)
ax1.set_title('Accuracy - Transfer Learning', fontsize=14, fontweight='bold')
ax1.legend(fontsize=10)
ax1.grid(True, alpha=0.3)

# Loss
ax2.plot(epochs_range, all_loss, label='Train Loss', linewidth=2)
ax2.plot(epochs_range, all_val_loss, label='Val Loss', linewidth=2)
ax2.axvline(x=phase1_end, color='red', linestyle='--', label='Fine-tuning Start', linewidth=2)
ax2.set_xlabel('Epochs', fontsize=12)
ax2.set_ylabel('Loss', fontsize=12)
ax2.set_title('Loss - Transfer Learning', fontsize=14, fontweight='bold')
ax2.legend(fontsize=10)
ax2.grid(True, alpha=0.3)

plt.tight_layout()
curves_path = f'results/training_curves_{timestamp}.png'
plt.savefig(curves_path, dpi=300, bbox_inches='tight')
print(f"✅ Courbes d'entraînement sauvegardées: {curves_path}")
plt.close()

# ============================================
# 🎉 RÉSUMÉ FINAL
# ============================================
print("\n" + "=" * 80)
print("🎉 ENTRAÎNEMENT TERMINÉ AVEC SUCCÈS!")
print("=" * 80)
print(f"\n📂 Fichiers générés:")
print(f"   • Modèle: {model_path}")
print(f"   • Métadonnées: {metadata_path}")
print(f"   • Résultats: {results_path}")
print(f"   • Rapport: {report_path}")
print(f"   • Matrice confusion: {cm_path}")
print(f"   • Matrice normalisée: {cm_norm_path}")
print(f"   • Courbes: {curves_path}")

print(f"\n📊 Performance finale:")
print(f"   🎯 Accuracy: {results_dict['val_accuracy']*100:.2f}%")
print(f"   🎯 AUC: {results_dict['val_auc']:.4f}")
print(f"   🎯 F1-Score: {f1_score:.4f}")

print("\n💡 Prochaines étapes:")
print("   1. Exécuter compare_models.py pour comparer avec le modèle précédent")
print("   2. Si satisfait, remplacer le modèle dans app.py")
print("   3. Tester avec l'API Flask")

print("\n" + "=" * 80)
