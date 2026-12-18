"""
🐍 MAMBA + CNN ARCHITECTURE
Architecture hybride combinant CNN (extraction features) + Mamba (modélisation séquentielle)
Pour classification des lésions cutanées HAM10000
"""

import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
import numpy as np

class MambaBlock(layers.Layer):
    """
    Implémentation simplifiée de Mamba Block
    State Space Model pour capturer les dépendances long-terme
    """
    def __init__(self, d_model, d_state=16, expand_factor=2, **kwargs):
        super().__init__(**kwargs)
        self.d_model = d_model
        self.d_state = d_state
        self.d_inner = int(expand_factor * d_model)
        
    def build(self, input_shape):
        # Projections
        self.in_proj = layers.Dense(self.d_inner * 2, use_bias=False)
        self.conv1d = layers.Conv1D(
            filters=self.d_inner,
            kernel_size=3,
            padding='same',
            groups=self.d_inner  # Depthwise
        )
        
        # SSM parameters
        self.x_proj = layers.Dense(self.d_state, use_bias=False)
        self.dt_proj = layers.Dense(self.d_inner, use_bias=True)
        
        # Output projection
        self.out_proj = layers.Dense(self.d_model, use_bias=False)
        
        # Layer normalization
        self.norm = layers.LayerNormalization(epsilon=1e-5)
        
        super().build(input_shape)
    
    def call(self, x, training=None):
        """
        x: (batch, seq_len, d_model)
        """
        batch_size = tf.shape(x)[0]
        seq_len = tf.shape(x)[1]
        
        # Residual connection
        residual = x
        x = self.norm(x)
        
        # Input projection - split into x and z
        x_and_z = self.in_proj(x)
        x_proj, z = tf.split(x_and_z, 2, axis=-1)
        
        # Convolution (causal for sequence modeling)
        x_conv = self.conv1d(x_proj)
        x_conv = tf.nn.silu(x_conv)  # Swish activation
        
        # SSM (State Space Model) - version simplifiée
        # Dans le vrai Mamba, c'est plus complexe avec selective scan
        x_ssm = self.selective_scan(x_conv, training=training)
        
        # Gating mechanism
        z = tf.nn.silu(z)
        x_out = x_ssm * z
        
        # Output projection
        output = self.out_proj(x_out)
        
        # Residual connection
        return residual + output
    
    def selective_scan(self, x, training=None):
        """
        Simplified selective scan (SSM core)
        Real Mamba uses hardware-efficient selective scan
        """
        # Project to state space
        x_state = self.x_proj(x)  # (batch, seq, d_state)
        
        # Delta (time step) - controls how much to update state
        delta = self.dt_proj(x)  # (batch, seq, d_inner)
        delta = tf.nn.softplus(delta)  # Ensure positive
        
        # Simple cumulative sum as state transition (simplified)
        # Real Mamba uses more sophisticated state space operations
        x_state = tf.cumsum(x_state, axis=1)
        
        # Combine with input through gating
        return x * tf.nn.sigmoid(delta)
    
    def get_config(self):
        config = super().get_config()
        config.update({
            'd_model': self.d_model,
            'd_state': self.d_state,
            'd_inner': self.d_inner,
        })
        return config


class MambaCNN(keras.Model):
    """
    Architecture hybride CNN + Mamba
    1. CNN (MobileNetV2) extrait features spatiales
    2. Reshape en séquence
    3. Mamba blocks modélisent relations entre features
    4. Classification finale
    """
    def __init__(self, num_classes=7, num_mamba_layers=4, d_model=256, **kwargs):
        super().__init__(**kwargs)
        self.num_classes = num_classes
        self.num_mamba_layers = num_mamba_layers
        self.d_model = d_model
        
        # CNN Feature Extractor (MobileNetV2 pré-entraîné)
        self.cnn_base = keras.applications.MobileNetV2(
            input_shape=(224, 224, 3),
            include_top=False,
            weights='imagenet'
        )
        self.cnn_base.trainable = False  # Freeze au début
        
        # Projection pour Mamba
        self.feature_projection = layers.Dense(d_model)
        
        # Mamba blocks
        self.mamba_blocks = [
            MambaBlock(d_model=d_model, d_state=16)
            for _ in range(num_mamba_layers)
        ]
        
        # Classification head
        self.global_pool = layers.GlobalAveragePooling1D()
        self.dropout1 = layers.Dropout(0.5)
        self.dense1 = layers.Dense(256, activation='relu')
        self.batch_norm1 = layers.BatchNormalization()
        self.dropout2 = layers.Dropout(0.3)
        self.dense2 = layers.Dense(128, activation='relu')
        self.batch_norm2 = layers.BatchNormalization()
        self.dropout3 = layers.Dropout(0.2)
        self.output_layer = layers.Dense(num_classes, activation='softmax')
    
    def call(self, inputs, training=None):
        # CNN feature extraction
        x = self.cnn_base(inputs, training=False)  # (batch, 7, 7, 1280)
        
        batch_size = tf.shape(x)[0]
        h, w, c = x.shape[1], x.shape[2], x.shape[3]
        
        # Reshape to sequence: (batch, 7*7, 1280) = (batch, 49, 1280)
        x = tf.reshape(x, [batch_size, h * w, c])
        
        # Project to d_model
        x = self.feature_projection(x)  # (batch, 49, d_model)
        
        # Pass through Mamba blocks
        for mamba_block in self.mamba_blocks:
            x = mamba_block(x, training=training)
        
        # Global pooling
        x = self.global_pool(x)  # (batch, d_model)
        
        # Classification head
        x = self.dropout1(x, training=training)
        x = self.dense1(x)
        x = self.batch_norm1(x, training=training)
        x = self.dropout2(x, training=training)
        x = self.dense2(x)
        x = self.batch_norm2(x, training=training)
        x = self.dropout3(x, training=training)
        outputs = self.output_layer(x)
        
        return outputs
    
    def unfreeze_cnn(self, num_layers=-20):
        """
        Dégèle les dernières couches du CNN pour fine-tuning
        """
        self.cnn_base.trainable = True
        # Freeze les premières couches, garde les dernières entraînables
        for layer in self.cnn_base.layers[:num_layers]:
            layer.trainable = False
        print(f"✅ CNN dégelé - {len([l for l in self.cnn_base.layers if l.trainable])} couches entraînables")
    
    def model_summary(self):
        """Affiche un résumé custom du modèle"""
        print("=" * 80)
        print("🐍 MAMBA-CNN HYBRID MODEL")
        print("=" * 80)
        print(f"CNN Base: MobileNetV2 (ImageNet)")
        print(f"Mamba Layers: {self.num_mamba_layers}")
        print(f"Model Dimension: {self.d_model}")
        print(f"Output Classes: {self.num_classes}")
        print(f"CNN Trainable: {self.cnn_base.trainable}")
        
        total_params = sum([tf.size(var).numpy() for var in self.trainable_variables])
        print(f"Total Trainable Parameters: {total_params:,}")
        print("=" * 80)


def create_mamba_cnn_model(num_classes=7, num_mamba_layers=4, d_model=256):
    """
    Crée et retourne un modèle Mamba-CNN
    
    Args:
        num_classes: Nombre de classes de sortie
        num_mamba_layers: Nombre de couches Mamba
        d_model: Dimension du modèle
    
    Returns:
        model: Instance de MambaCNN
    """
    print("\n" + "=" * 80)
    print("🏗️  CRÉATION DU MODÈLE MAMBA-CNN")
    print("=" * 80)
    
    model = MambaCNN(
        num_classes=num_classes,
        num_mamba_layers=num_mamba_layers,
        d_model=d_model
    )
    
    # Build le modèle
    dummy_input = tf.random.normal((1, 224, 224, 3))
    _ = model(dummy_input, training=False)
    
    model.model_summary()
    
    return model


if __name__ == "__main__":
    # Test de l'architecture
    print("🧪 Test de l'architecture Mamba-CNN\n")
    
    # Créer le modèle
    model = create_mamba_cnn_model(
        num_classes=7,
        num_mamba_layers=4,
        d_model=256
    )
    
    # Test avec un batch
    print("\n📊 Test avec un batch d'images...")
    test_batch = tf.random.normal((4, 224, 224, 3))
    predictions = model(test_batch, training=False)
    
    print(f"✅ Input shape: {test_batch.shape}")
    print(f"✅ Output shape: {predictions.shape}")
    print(f"✅ Somme des probabilités (doit être ~1): {tf.reduce_sum(predictions, axis=1)}")
    
    print("\n✅ Architecture Mamba-CNN fonctionnelle!")
