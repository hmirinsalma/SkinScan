"""
Training script for Mamba-CNN hybrid model for skin cancer classification
Uses HAM10000 dataset with MobileNetV2 feature extraction + Mamba sequence modeling
"""

import os
import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import ModelCheckpoint, EarlyStopping, ReduceLROnPlateau
from sklearn.model_selection import train_test_split
from sklearn.utils.class_weight import compute_class_weight
import matplotlib.pyplot as plt
from datetime import datetime
from pathlib import Path

# Import our Mamba model architecture
from mamba_model import create_mamba_cnn_model

# Configuration
IMG_SIZE = 224
BATCH_SIZE = 32
EPOCHS = 50
LEARNING_RATE = 0.0001

# Dataset paths
DATASET_PATH = Path("dataset/HAM10000")
IMAGES_PATH = DATASET_PATH / "images"
METADATA_PATH = DATASET_PATH / "HAM10000_metadata.csv"

# Output paths
MODELS_DIR = Path("models")
MODELS_DIR.mkdir(exist_ok=True)

# Class names
CLASS_NAMES = ['mel', 'nv', 'bcc', 'akiec', 'bkl', 'df', 'vasc']

print("=" * 60)
print("🚀 Training Mamba-CNN Hybrid Model for SkinScan")
print("=" * 60)

# Check GPU availability
print("\n📊 System Information:")
print(f"TensorFlow version: {tf.__version__}")
print(f"GPU Available: {tf.config.list_physical_devices('GPU')}")
if tf.config.list_physical_devices('GPU'):
    print("✅ Training will use GPU")
else:
    print("⚠️  Training will use CPU (slower)")

# Load metadata
print(f"\n📂 Loading dataset from: {METADATA_PATH}")
if not METADATA_PATH.exists():
    raise FileNotFoundError(f"Metadata file not found: {METADATA_PATH}")

df = pd.read_csv(METADATA_PATH)
print(f"✅ Loaded {len(df)} images")

# Check class distribution
print("\n📊 Class Distribution:")
class_counts = df['dx'].value_counts()
for class_name, count in class_counts.items():
    print(f"  {class_name}: {count} ({count/len(df)*100:.1f}%)")

# Prepare image paths
df['image_path'] = df['image_id'].apply(lambda x: str(IMAGES_PATH / f"{x}.jpg"))

# Verify images exist
missing_images = []
for idx, row in df.iterrows():
    if not Path(row['image_path']).exists():
        missing_images.append(row['image_id'])

if missing_images:
    print(f"\n⚠️  Warning: {len(missing_images)} images not found")
    df = df[df['image_path'].apply(lambda x: Path(x).exists())]
    print(f"✅ Proceeding with {len(df)} valid images")

# Split dataset
print("\n📊 Splitting dataset...")
train_df, temp_df = train_test_split(df, test_size=0.3, stratify=df['dx'], random_state=42)
val_df, test_df = train_test_split(temp_df, test_size=0.5, stratify=temp_df['dx'], random_state=42)

print(f"  Training set: {len(train_df)} images")
print(f"  Validation set: {len(val_df)} images")
print(f"  Test set: {len(test_df)} images")

# Calculate class weights for imbalanced dataset
print("\n⚖️  Calculating class weights for imbalanced dataset...")
class_weights_array = compute_class_weight(
    'balanced',
    classes=np.unique(train_df['dx']),
    y=train_df['dx']
)
class_weights = dict(zip(range(len(CLASS_NAMES)), class_weights_array))
print("Class weights:")
for idx, (class_name, weight) in enumerate(zip(CLASS_NAMES, class_weights_array)):
    print(f"  {class_name}: {weight:.2f}")

# Data augmentation for training
print("\n🔄 Setting up data augmentation...")
train_datagen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=20,
    width_shift_range=0.2,
    height_shift_range=0.2,
    horizontal_flip=True,
    vertical_flip=True,
    zoom_range=0.2,
    shear_range=0.1,
    fill_mode='nearest'
)

# No augmentation for validation/test
val_test_datagen = ImageDataGenerator(rescale=1./255)

# Create data generators
train_generator = train_datagen.flow_from_dataframe(
    train_df,
    x_col='image_path',
    y_col='dx',
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode='categorical',
    shuffle=True,
    seed=42
)

val_generator = val_test_datagen.flow_from_dataframe(
    val_df,
    x_col='image_path',
    y_col='dx',
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode='categorical',
    shuffle=False
)

test_generator = val_test_datagen.flow_from_dataframe(
    test_df,
    x_col='image_path',
    y_col='dx',
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode='categorical',
    shuffle=False
)

print(f"✅ Data generators created")
print(f"  Classes: {train_generator.class_indices}")

# Create Mamba-CNN model
print("\n🏗️  Building Mamba-CNN hybrid model...")
model = create_mamba_cnn_model(
    input_shape=(IMG_SIZE, IMG_SIZE, 3),
    num_classes=len(CLASS_NAMES),
    mamba_dim=256,
    num_mamba_blocks=2
)

print("\n📋 Model Architecture Summary:")
model.summary()

# Count parameters
total_params = model.count_params()
print(f"\n📊 Total parameters: {total_params:,}")

# Compile model
print("\n⚙️  Compiling model...")
optimizer = keras.optimizers.Adam(learning_rate=LEARNING_RATE)
model.compile(
    optimizer=optimizer,
    loss='categorical_crossentropy',
    metrics=['accuracy', keras.metrics.AUC(name='auc')]
)
print("✅ Model compiled")

# Callbacks
timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
model_filename = f"mamba_cnn_model_{timestamp}.keras"
model_path = MODELS_DIR / model_filename

callbacks = [
    ModelCheckpoint(
        str(model_path),
        monitor='val_accuracy',
        save_best_only=True,
        mode='max',
        verbose=1
    ),
    EarlyStopping(
        monitor='val_loss',
        patience=10,
        restore_best_weights=True,
        verbose=1
    ),
    ReduceLROnPlateau(
        monitor='val_loss',
        factor=0.5,
        patience=5,
        min_lr=1e-7,
        verbose=1
    )
]

print(f"\n💾 Model will be saved to: {model_path}")

# Train model
print("\n🚀 Starting training...\n")
print("=" * 60)

history = model.fit(
    train_generator,
    epochs=EPOCHS,
    validation_data=val_generator,
    class_weight=class_weights,
    callbacks=callbacks,
    verbose=1
)

print("\n" + "=" * 60)
print("✅ Training completed!")
print("=" * 60)

# Evaluate on test set
print("\n📊 Evaluating on test set...")
test_loss, test_accuracy, test_auc = model.evaluate(test_generator, verbose=1)
print(f"\n🎯 Test Results:")
print(f"  Loss: {test_loss:.4f}")
print(f"  Accuracy: {test_accuracy*100:.2f}%")
print(f"  AUC: {test_auc:.4f}")

# Save training history
history_path = MODELS_DIR / f"mamba_cnn_history_{timestamp}.npy"
np.save(history_path, history.history)
print(f"\n💾 Training history saved to: {history_path}")

# Plot training history
print("\n📊 Generating training plots...")
fig, axes = plt.subplots(2, 2, figsize=(15, 10))
fig.suptitle('Mamba-CNN Training History', fontsize=16)

# Accuracy
axes[0, 0].plot(history.history['accuracy'], label='Train Accuracy')
axes[0, 0].plot(history.history['val_accuracy'], label='Val Accuracy')
axes[0, 0].set_title('Model Accuracy')
axes[0, 0].set_xlabel('Epoch')
axes[0, 0].set_ylabel('Accuracy')
axes[0, 0].legend()
axes[0, 0].grid(True)

# Loss
axes[0, 1].plot(history.history['loss'], label='Train Loss')
axes[0, 1].plot(history.history['val_loss'], label='Val Loss')
axes[0, 1].set_title('Model Loss')
axes[0, 1].set_xlabel('Epoch')
axes[0, 1].set_ylabel('Loss')
axes[0, 1].legend()
axes[0, 1].grid(True)

# AUC
axes[1, 0].plot(history.history['auc'], label='Train AUC')
axes[1, 0].plot(history.history['val_auc'], label='Val AUC')
axes[1, 0].set_title('Model AUC')
axes[1, 0].set_xlabel('Epoch')
axes[1, 0].set_ylabel('AUC')
axes[1, 0].legend()
axes[1, 0].grid(True)

# Learning Rate
if 'lr' in history.history:
    axes[1, 1].plot(history.history['lr'])
    axes[1, 1].set_title('Learning Rate')
    axes[1, 1].set_xlabel('Epoch')
    axes[1, 1].set_ylabel('LR')
    axes[1, 1].set_yscale('log')
    axes[1, 1].grid(True)
else:
    axes[1, 1].text(0.5, 0.5, 'Learning Rate history not available', 
                    ha='center', va='center', transform=axes[1, 1].transAxes)

plt.tight_layout()
plot_path = MODELS_DIR / f"mamba_cnn_training_{timestamp}.png"
plt.savefig(plot_path, dpi=300, bbox_inches='tight')
print(f"✅ Training plots saved to: {plot_path}")

# Save model info
info_path = MODELS_DIR / f"mamba_cnn_info_{timestamp}.txt"
with open(info_path, 'w', encoding='utf-8') as f:
    f.write("=" * 60 + "\n")
    f.write("Mamba-CNN Hybrid Model - Training Summary\n")
    f.write("=" * 60 + "\n\n")
    f.write(f"Model: {model_filename}\n")
    f.write(f"Training Date: {timestamp}\n\n")
    f.write(f"Architecture:\n")
    f.write(f"  - Feature Extractor: MobileNetV2 (ImageNet pretrained)\n")
    f.write(f"  - Sequence Modeling: Mamba (2 blocks, 256 dimensions)\n")
    f.write(f"  - Total Parameters: {total_params:,}\n\n")
    f.write(f"Training Configuration:\n")
    f.write(f"  - Image Size: {IMG_SIZE}x{IMG_SIZE}\n")
    f.write(f"  - Batch Size: {BATCH_SIZE}\n")
    f.write(f"  - Epochs: {len(history.history['loss'])}\n")
    f.write(f"  - Initial Learning Rate: {LEARNING_RATE}\n")
    f.write(f"  - Optimizer: Adam\n\n")
    f.write(f"Dataset:\n")
    f.write(f"  - Training samples: {len(train_df)}\n")
    f.write(f"  - Validation samples: {len(val_df)}\n")
    f.write(f"  - Test samples: {len(test_df)}\n")
    f.write(f"  - Classes: {len(CLASS_NAMES)}\n")
    f.write(f"  - Class names: {', '.join(CLASS_NAMES)}\n\n")
    f.write(f"Final Results:\n")
    f.write(f"  - Test Accuracy: {test_accuracy*100:.2f}%\n")
    f.write(f"  - Test Loss: {test_loss:.4f}\n")
    f.write(f"  - Test AUC: {test_auc:.4f}\n\n")
    f.write(f"Best Validation Accuracy: {max(history.history['val_accuracy'])*100:.2f}%\n")
    f.write(f"Best Validation AUC: {max(history.history['val_auc']):.4f}\n")

print(f"💾 Model info saved to: {info_path}")

print("\n" + "=" * 60)
print("✅ TRAINING COMPLETE!")
print("=" * 60)
print(f"\n📦 Generated Files:")
print(f"  1. Model: {model_path}")
print(f"  2. History: {history_path}")
print(f"  3. Plots: {plot_path}")
print(f"  4. Info: {info_path}")
print(f"\n🎯 Mamba-CNN Test Accuracy: {test_accuracy*100:.2f}%")
print(f"🎯 Mamba-CNN Test AUC: {test_auc:.4f}")
print("\n💡 Next step: Update app.py to load both models for comparison")
print("=" * 60)
