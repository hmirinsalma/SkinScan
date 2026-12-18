"""
📊 COMPARAISON DES MODÈLES
Compare le modèle original (CNN custom) avec le modèle Transfer Learning (EfficientNetB0)
"""

import tensorflow as tf
import numpy as np
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, precision_recall_fscore_support
import matplotlib.pyplot as plt
import seaborn as sns
import json
import os
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from datetime import datetime
import pandas as pd

# Configuration
IMG_SIZE = (224, 224)
BATCH_SIZE = 32
CLASS_NAMES = ['akiec', 'bcc', 'bkl', 'df', 'mel', 'nv', 'vasc']

print("=" * 80)
print("📊 COMPARAISON DES MODÈLES - SkinScan")
print("=" * 80)

# ============================================
# 📂 CHARGER LES DONNÉES DE TEST
# ============================================
print("\n📂 Chargement des données de validation...")

test_datagen = ImageDataGenerator(rescale=1./255, validation_split=0.2)

test_generator = test_datagen.flow_from_directory(
    'data/HAM10000',
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    class_mode='categorical',
    subset='validation',
    shuffle=False,
    seed=42
)

print(f"✅ Validation samples: {test_generator.samples}")

# ============================================
# 🔍 TROUVER LES MODÈLES
# ============================================
print("\n🔍 Recherche des modèles...")

# Modèle original (CNN custom)
original_models = [f for f in os.listdir('models') if f.startswith('skincancer_model_') and f.endswith('.keras')]
if not original_models:
    print("❌ Aucun modèle original trouvé!")
    print("   Cherchez un fichier comme: skincancer_model_YYYYMMDD_HHMMSS.keras")
    exit(1)

original_model_path = os.path.join('models', sorted(original_models)[-1])  # Le plus récent
print(f"✅ Modèle original trouvé: {original_model_path}")

# Modèle Transfer Learning
transfer_models = [f for f in os.listdir('models') if f.startswith('skinscan_efficientnet_') and f.endswith('.keras')]
if not transfer_models:
    print("❌ Aucun modèle Transfer Learning trouvé!")
    print("   Exécutez d'abord: python train_transfer_learning.py")
    exit(1)

transfer_model_path = os.path.join('models', sorted(transfer_models)[-1])  # Le plus récent
print(f"✅ Modèle Transfer Learning trouvé: {transfer_model_path}")

# ============================================
# 📦 CHARGER LES MODÈLES
# ============================================
print("\n📦 Chargement des modèles...")

print("   Chargement du modèle original...")
model_original = tf.keras.models.load_model(original_model_path)
print(f"   ✅ Modèle original chargé ({model_original.count_params():,} params)")

print("   Chargement du modèle Transfer Learning...")
model_transfer = tf.keras.models.load_model(transfer_model_path)
print(f"   ✅ Modèle Transfer Learning chargé ({model_transfer.count_params():,} params)")

# ============================================
# 🧪 ÉVALUATION DES MODÈLES
# ============================================
print("\n" + "=" * 80)
print("🧪 ÉVALUATION DES MODÈLES")
print("=" * 80)

# Évaluation modèle original
print("\n1️⃣  Évaluation du modèle ORIGINAL (CNN Custom)...")
test_generator.reset()
results_original = model_original.evaluate(test_generator, verbose=1)

# Prédictions modèle original
test_generator.reset()
y_pred_original = model_original.predict(test_generator, verbose=1)
y_pred_classes_original = np.argmax(y_pred_original, axis=1)

# Évaluation modèle Transfer Learning
print("\n2️⃣  Évaluation du modèle TRANSFER LEARNING (EfficientNetB0)...")
test_generator.reset()
results_transfer = model_transfer.evaluate(test_generator, verbose=1)

# Prédictions modèle Transfer Learning
test_generator.reset()
y_pred_transfer = model_transfer.predict(test_generator, verbose=1)
y_pred_classes_transfer = np.argmax(y_pred_transfer, axis=1)

# Ground truth
y_true = test_generator.classes

# ============================================
# 📊 CALCUL DES MÉTRIQUES
# ============================================
print("\n📊 Calcul des métriques détaillées...")

# Métriques modèle original
precision_orig, recall_orig, f1_orig, _ = precision_recall_fscore_support(
    y_true, y_pred_classes_original, average='weighted'
)

# Métriques modèle Transfer Learning
precision_tl, recall_tl, f1_tl, _ = precision_recall_fscore_support(
    y_true, y_pred_classes_transfer, average='weighted'
)

# Accuracy
accuracy_orig = accuracy_score(y_true, y_pred_classes_original)
accuracy_tl = accuracy_score(y_true, y_pred_classes_transfer)

# ============================================
# 📈 TABLEAU COMPARATIF
# ============================================
print("\n" + "=" * 80)
print("📈 TABLEAU COMPARATIF DES PERFORMANCES")
print("=" * 80)

comparison_data = {
    'Métrique': ['Accuracy', 'Precision', 'Recall', 'F1-Score', 'Loss', 'Paramètres'],
    'CNN Custom (Original)': [
        f"{accuracy_orig*100:.2f}%",
        f"{precision_orig:.4f}",
        f"{recall_orig:.4f}",
        f"{f1_orig:.4f}",
        f"{results_original[0]:.4f}",
        f"{model_original.count_params():,}"
    ],
    'EfficientNetB0 (Transfer Learning)': [
        f"{accuracy_tl*100:.2f}%",
        f"{precision_tl:.4f}",
        f"{recall_tl:.4f}",
        f"{f1_tl:.4f}",
        f"{results_transfer[0]:.4f}",
        f"{model_transfer.count_params():,}"
    ],
    'Amélioration': [
        f"{(accuracy_tl - accuracy_orig)*100:+.2f}%",
        f"{(precision_tl - precision_orig)*100:+.2f}%",
        f"{(recall_tl - recall_orig)*100:+.2f}%",
        f"{(f1_tl - f1_orig)*100:+.2f}%",
        f"{(results_original[0] - results_transfer[0]):+.4f}",
        f"{((model_transfer.count_params() - model_original.count_params()) / model_original.count_params() * 100):+.1f}%"
    ]
}

df_comparison = pd.DataFrame(comparison_data)
print("\n" + df_comparison.to_string(index=False))

# Sauvegarder le tableau
os.makedirs('comparison', exist_ok=True)
timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
comparison_path = f'comparison/comparison_{timestamp}.csv'
df_comparison.to_csv(comparison_path, index=False)
print(f"\n✅ Tableau sauvegardé: {comparison_path}")

# ============================================
# 📊 GRAPHIQUE COMPARATIF
# ============================================
print("\n📊 Génération du graphique comparatif...")

metrics_names = ['Accuracy', 'Precision', 'Recall', 'F1-Score']
metrics_original = [accuracy_orig, precision_orig, recall_orig, f1_orig]
metrics_transfer = [accuracy_tl, precision_tl, recall_tl, f1_tl]

x = np.arange(len(metrics_names))
width = 0.35

fig, ax = plt.subplots(figsize=(12, 7))
bars1 = ax.bar(x - width/2, metrics_original, width, label='CNN Custom (Original)', 
               color='#6C63FF', alpha=0.8)
bars2 = ax.bar(x + width/2, metrics_transfer, width, label='EfficientNetB0 (Transfer Learning)', 
               color='#4CAF50', alpha=0.8)

ax.set_xlabel('Métriques', fontsize=12, fontweight='bold')
ax.set_ylabel('Score', fontsize=12, fontweight='bold')
ax.set_title('Comparaison des Performances - CNN Custom vs Transfer Learning', 
             fontsize=14, fontweight='bold', pad=20)
ax.set_xticks(x)
ax.set_xticklabels(metrics_names, fontsize=11)
ax.legend(fontsize=11, loc='lower right')
ax.grid(True, alpha=0.3, axis='y')
ax.set_ylim([0, 1.0])

# Ajouter les valeurs sur les barres
def autolabel(bars):
    for bar in bars:
        height = bar.get_height()
        ax.annotate(f'{height:.3f}',
                    xy=(bar.get_x() + bar.get_width() / 2, height),
                    xytext=(0, 3),
                    textcoords="offset points",
                    ha='center', va='bottom',
                    fontsize=9, fontweight='bold')

autolabel(bars1)
autolabel(bars2)

plt.tight_layout()
graph_path = f'comparison/comparison_graph_{timestamp}.png'
plt.savefig(graph_path, dpi=300, bbox_inches='tight')
print(f"✅ Graphique sauvegardé: {graph_path}")
plt.close()

# ============================================
# 📊 MATRICE DE CONFUSION CÔTE À CÔTE
# ============================================
print("\n📊 Génération des matrices de confusion...")

cm_original = confusion_matrix(y_true, y_pred_classes_original)
cm_transfer = confusion_matrix(y_true, y_pred_classes_transfer)

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(18, 7))

# Original
sns.heatmap(cm_original, annot=True, fmt='d', cmap='Purples', 
            xticklabels=CLASS_NAMES, yticklabels=CLASS_NAMES,
            ax=ax1, cbar_kws={'label': 'Nombre'})
ax1.set_title('CNN Custom (Original)', fontsize=14, fontweight='bold', pad=15)
ax1.set_ylabel('Vraie Classe', fontsize=11)
ax1.set_xlabel('Classe Prédite', fontsize=11)

# Transfer Learning
sns.heatmap(cm_transfer, annot=True, fmt='d', cmap='Greens',
            xticklabels=CLASS_NAMES, yticklabels=CLASS_NAMES,
            ax=ax2, cbar_kws={'label': 'Nombre'})
ax2.set_title('EfficientNetB0 (Transfer Learning)', fontsize=14, fontweight='bold', pad=15)
ax2.set_ylabel('Vraie Classe', fontsize=11)
ax2.set_xlabel('Classe Prédite', fontsize=11)

plt.tight_layout()
cm_path = f'comparison/confusion_matrices_{timestamp}.png'
plt.savefig(cm_path, dpi=300, bbox_inches='tight')
print(f"✅ Matrices de confusion sauvegardées: {cm_path}")
plt.close()

# ============================================
# 📋 RAPPORT PAR CLASSE
# ============================================
print("\n📋 Génération du rapport par classe...")

report_orig = classification_report(y_true, y_pred_classes_original, 
                                   target_names=CLASS_NAMES, output_dict=True)
report_tl = classification_report(y_true, y_pred_classes_transfer,
                                 target_names=CLASS_NAMES, output_dict=True)

# Créer tableau comparatif par classe
class_comparison = []
for class_name in CLASS_NAMES:
    class_comparison.append({
        'Classe': class_name,
        'F1 Original': f"{report_orig[class_name]['f1-score']:.4f}",
        'F1 Transfer Learning': f"{report_tl[class_name]['f1-score']:.4f}",
        'Amélioration': f"{(report_tl[class_name]['f1-score'] - report_orig[class_name]['f1-score'])*100:+.2f}%"
    })

df_class_comp = pd.DataFrame(class_comparison)
print("\n" + "=" * 80)
print("📊 COMPARAISON PAR CLASSE (F1-Score)")
print("=" * 80)
print("\n" + df_class_comp.to_string(index=False))

class_comp_path = f'comparison/class_comparison_{timestamp}.csv'
df_class_comp.to_csv(class_comp_path, index=False)
print(f"\n✅ Comparaison par classe sauvegardée: {class_comp_path}")

# ============================================
# 📝 RAPPORT COMPLET
# ============================================
print("\n📝 Génération du rapport complet...")

report_text = f"""
{'=' * 80}
RAPPORT DE COMPARAISON DES MODÈLES - SKINSCAN
{'=' * 80}

Date: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}

MODÈLES COMPARÉS
----------------
1. CNN Custom (Original): {original_model_path}
   • Architecture: CNN personnalisé
   • Paramètres: {model_original.count_params():,}
   • Entraînement: From scratch

2. EfficientNetB0 (Transfer Learning): {transfer_model_path}
   • Architecture: EfficientNetB0 (pré-entraîné ImageNet)
   • Paramètres: {model_transfer.count_params():,}
   • Entraînement: Transfer Learning + Fine-tuning

{'=' * 80}
RÉSULTATS GLOBAUX
{'=' * 80}

MODÈLE ORIGINAL (CNN Custom):
   • Accuracy:  {accuracy_orig*100:.2f}%
   • Precision: {precision_orig:.4f}
   • Recall:    {recall_orig:.4f}
   • F1-Score:  {f1_orig:.4f}
   • Loss:      {results_original[0]:.4f}

MODÈLE TRANSFER LEARNING (EfficientNetB0):
   • Accuracy:  {accuracy_tl*100:.2f}%
   • Precision: {precision_tl:.4f}
   • Recall:    {recall_tl:.4f}
   • F1-Score:  {f1_tl:.4f}
   • Loss:      {results_transfer[0]:.4f}

AMÉLIORATION:
   • Accuracy:  {(accuracy_tl - accuracy_orig)*100:+.2f}% points
   • Precision: {(precision_tl - precision_orig)*100:+.2f}% points
   • Recall:    {(recall_tl - recall_orig)*100:+.2f}% points
   • F1-Score:  {(f1_tl - f1_orig)*100:+.2f}% points
   • Loss:      {(results_original[0] - results_transfer[0]):+.4f}

{'=' * 80}
PERFORMANCE PAR CLASSE
{'=' * 80}

{df_class_comp.to_string(index=False)}

{'=' * 80}
CONCLUSION
{'=' * 80}

Le modèle avec Transfer Learning (EfficientNetB0) montre une amélioration de 
{(accuracy_tl - accuracy_orig)*100:.2f}% en accuracy par rapport au CNN custom.

Performance finale:
   • CNN Custom:         {accuracy_orig*100:.2f}%
   • Transfer Learning:  {accuracy_tl*100:.2f}%

RECOMMANDATION: {'✅ Adopter le modèle Transfer Learning' if accuracy_tl > accuracy_orig else '⚠️ Revoir la configuration'}

{'=' * 80}
FICHIERS GÉNÉRÉS
{'=' * 80}

• Tableau comparatif: {comparison_path}
• Graphique: {graph_path}
• Matrices de confusion: {cm_path}
• Comparaison par classe: {class_comp_path}
• Ce rapport: comparison/report_{timestamp}.txt

{'=' * 80}
"""

report_path = f'comparison/report_{timestamp}.txt'
with open(report_path, 'w', encoding='utf-8') as f:
    f.write(report_text)

print(report_text)
print(f"✅ Rapport complet sauvegardé: {report_path}")

# ============================================
# 🎉 RÉSUMÉ FINAL
# ============================================
print("\n" + "=" * 80)
print("🎉 COMPARAISON TERMINÉE!")
print("=" * 80)

improvement = (accuracy_tl - accuracy_orig) * 100
if improvement > 0:
    print(f"\n✅ Le Transfer Learning apporte une amélioration de {improvement:.2f}% !")
    print(f"   📈 {accuracy_orig*100:.2f}% → {accuracy_tl*100:.2f}%")
    print(f"\n💡 Recommandation:")
    print(f"   • Remplacer le modèle dans app.py par: {os.path.basename(transfer_model_path)}")
    print(f"   • Mettre à jour model_metadata.json")
else:
    print(f"\n⚠️  Le Transfer Learning n'apporte pas d'amélioration significative.")
    print(f"   • Essayer un autre architecture (ResNet50, DenseNet121)")
    print(f"   • Augmenter les epochs de fine-tuning")
    print(f"   • Ajuster les hyperparamètres")

print("\n📂 Tous les fichiers sont dans le dossier 'comparison/'")
print("=" * 80)
