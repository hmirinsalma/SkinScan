"""
API Flask pour les prédictions de cancer de peau
Charge le modèle entraîné et expose un endpoint /predict
"""

import os
import json
import numpy as np
from pathlib import Path
from datetime import datetime
import time

from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from PIL import Image
import tensorflow as tf
from tensorflow import keras

# Importer le service de chat
from chat_service import get_chat_service

# Importer le validateur d'images
from image_validator import ImageValidator

# Configuration
app = Flask(__name__)
CORS(app)  # Activer CORS pour permettre les requêtes depuis le frontend

# Configuration des uploads
UPLOAD_FOLDER = Path('temp_uploads')
UPLOAD_FOLDER.mkdir(exist_ok=True)
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16 MB max

# Charger les métadonnées et le modèle
MODELS_DIR = Path('models')
METADATA_FILE = Path('data/processed/dataset_metadata.json')

# Charger les métadonnées
print("=" * 70)
print("DEMARRAGE DE L'API FLASK")
print("=" * 70)

with open(METADATA_FILE, 'r', encoding='utf-8') as f:
    metadata = json.load(f)

CLASS_NAMES = metadata['class_mapping']['class_names']
IDX_TO_CLASS = {int(k): v for k, v in metadata['class_mapping']['idx_to_class'].items()}
IMG_SIZE = tuple(metadata['dataset_info']['image_size'])

print(f"[OK] Metadonnees chargees")
print(f"  Classes: {list(CLASS_NAMES.keys())}")
print(f"  Taille d'image: {IMG_SIZE}")

# Charger les 2 modèles pour comparaison
print("\n[*] Chargement des modeles pour comparaison...")

# Modèle 1: MobileNetV2 (CNN classique)
cnn_model_files = list(MODELS_DIR.glob('skincancer_model_*.keras'))
if not cnn_model_files:
    raise FileNotFoundError("Aucun modele CNN trouve dans le dossier models/")

cnn_model_path = max(cnn_model_files, key=lambda p: p.stat().st_mtime)
print(f"\n[CNN] Modele 1: {cnn_model_path.name}")
model_cnn = keras.models.load_model(cnn_model_path)
print(f"  [OK] Charge | Input: {model_cnn.input_shape} | Output: {model_cnn.output_shape}")

# Modèle 2: Mamba-CNN (hybride)
mamba_model_files = list(MODELS_DIR.glob('mamba_cnn_model_*.keras'))
if mamba_model_files:
    mamba_model_path = max(mamba_model_files, key=lambda p: p.stat().st_mtime)
    print(f"\n[MAMBA] Modele 2: {mamba_model_path.name}")
    model_mamba = keras.models.load_model(mamba_model_path)
    print(f"  [OK] Charge | Input: {model_mamba.input_shape} | Output: {model_mamba.output_shape}")
else:
    model_mamba = None
    print(f"\n[!] Modele 2 (Mamba-CNN) non trouve - fonctionnement en mode single-model")
    print(f"  [i] Entrainer avec: python train_mamba.py")

# Garder 'model' pour compatibilité avec le code existant
model = model_cnn

# Initialiser le service de chat (lazy loading)
chat_service = None

def get_chat():
    """Lazy loading du service de chat"""
    global chat_service
    if chat_service is None:
        print("\n[*] Initialisation du service de chat...")
        chat_service = get_chat_service()
    return chat_service

print()

# Statistiques
stats = {
    'total_predictions': 0,
    'start_time': datetime.now().isoformat()
}

def allowed_file(filename):
    """Vérifie si le fichier a une extension autorisée"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def preprocess_image(image_path):
    """Prétraite une image pour la prédiction"""
    # Charger l'image
    img = Image.open(image_path)
    
    # Convertir en RGB si nécessaire
    if img.mode != 'RGB':
        img = img.convert('RGB')
    
    # Redimensionner
    img = img.resize(IMG_SIZE, Image.Resampling.LANCZOS)
    
    # Convertir en array numpy
    img_array = np.array(img)
    
    # Normaliser (0-255 → 0-1)
    img_array = img_array.astype('float32') / 255.0
    
    # Ajouter dimension batch
    img_array = np.expand_dims(img_array, axis=0)
    
    return img_array

@app.route('/')
def home():
    """Page d'accueil de l'API"""
    return jsonify({
        'service': 'SkinScan ML API',
        'version': '2.0.0',
        'status': 'running',
        'models': {
            'cnn': {
                'name': cnn_model_path.name,
                'type': 'MobileNetV2 Transfer Learning',
                'status': 'loaded'
            },
            'mamba': {
                'name': mamba_model_path.name if model_mamba else None,
                'type': 'Mamba-CNN Hybrid',
                'status': 'loaded' if model_mamba else 'not_trained'
            }
        },
        'endpoints': {
            'predict': '/predict (POST) - Dual model predictions',
            'health': '/health (GET)',
            'stats': '/stats (GET)',
            'chat': '/chat (POST) - Medical chatbot'
        },
        'classes': list(CLASS_NAMES.values())
    })

@app.route('/health')
def health():
    """Endpoint de santé"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'timestamp': datetime.now().isoformat()
    })

@app.route('/stats')
def get_stats():
    """Retourne les statistiques de l'API"""
    return jsonify(stats)

@app.route('/predict', methods=['POST'])
def predict():
    """
    Endpoint de prédiction avec comparaison de 2 modèles
    
    Accepte: multipart/form-data avec un fichier image
    Retourne: JSON avec les prédictions des 2 modèles (CNN et Mamba-CNN)
    """
    start_time = time.time()
    
    # Vérifier qu'un fichier a été envoyé
    if 'file' not in request.files:
        return jsonify({
            'error': 'Aucun fichier fourni',
            'message': 'Veuillez envoyer un fichier avec la clé "file"'
        }), 400
    
    file = request.files['file']
    
    # Vérifier que le fichier a un nom
    if file.filename == '':
        return jsonify({
            'error': 'Nom de fichier vide',
            'message': 'Le fichier doit avoir un nom'
        }), 400
    
    # Vérifier l'extension
    if not allowed_file(file.filename):
        return jsonify({
            'error': 'Extension non autorisée',
            'message': f'Extensions autorisées: {", ".join(ALLOWED_EXTENSIONS)}'
        }), 400
    
    try:
        # Sauvegarder temporairement le fichier
        filename = secure_filename(file.filename)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S_%f')
        temp_filename = f"{timestamp}_{filename}"
        filepath = UPLOAD_FOLDER / temp_filename
        file.save(filepath)
        
        # Prétraiter l'image
        img_array = preprocess_image(filepath)
        
        # ============================================
        # VALIDATION DE L'IMAGE (avant prédiction)
        # ============================================
        # Faire une pré-validation rapide pour détecter les images évidement non-skin
        quick_validation = ImageValidator.detect_text_or_graphics(filepath)
        
        # ============================================
        # MODÈLE 1: CNN (MobileNetV2)
        # ============================================
        predictions_cnn = model_cnn.predict(img_array, verbose=0)
        predicted_class_idx_cnn = np.argmax(predictions_cnn[0])
        confidence_cnn = float(predictions_cnn[0][predicted_class_idx_cnn])
        
        # Convertir en classe
        predicted_class_code_cnn = IDX_TO_CLASS[predicted_class_idx_cnn]
        predicted_class_name_cnn = CLASS_NAMES[predicted_class_code_cnn]
        
        # Créer le dictionnaire de scores CNN
        scores_cnn = {}
        for idx, score in enumerate(predictions_cnn[0]):
            class_code = IDX_TO_CLASS[idx]
            class_name = CLASS_NAMES[class_code]
            scores_cnn[class_name] = round(float(score), 4)
        
        # ============================================
        # MODÈLE 2: Mamba-CNN (si disponible)
        # ============================================
        if model_mamba is not None:
            predictions_mamba = model_mamba.predict(img_array, verbose=0)
            predicted_class_idx_mamba = np.argmax(predictions_mamba[0])
            confidence_mamba = float(predictions_mamba[0][predicted_class_idx_mamba])
            
            # Convertir en classe
            predicted_class_code_mamba = IDX_TO_CLASS[predicted_class_idx_mamba]
            predicted_class_name_mamba = CLASS_NAMES[predicted_class_code_mamba]
            
            # Créer le dictionnaire de scores Mamba
            scores_mamba = {}
            for idx, score in enumerate(predictions_mamba[0]):
                class_code = IDX_TO_CLASS[idx]
                class_name = CLASS_NAMES[class_code]
                scores_mamba[class_name] = round(float(score), 4)
        else:
            # Si Mamba n'est pas disponible, utiliser null
            predicted_class_name_mamba = None
            predicted_class_code_mamba = None
            confidence_mamba = None
            scores_mamba = None
        
        # Temps de traitement
        processing_time = round(time.time() - start_time, 2)
        
        # ============================================
        # VALIDATION COMPLÈTE DE L'IMAGE
        # ============================================
        validation_result = ImageValidator.validate_image(
            filepath,
            predicted_class_name_cnn,
            confidence_cnn,
            predicted_class_name_mamba if model_mamba else None,
            confidence_mamba if model_mamba else None
        )
        
        # Nettoyer le fichier temporaire
        os.remove(filepath)
        
        # Incrémenter les stats
        stats['total_predictions'] += 1
        
        # Préparer la réponse avec les 2 modèles
        response = {
            'success': True,
            'validation': validation_result,  # Ajout des résultats de validation
            'model_cnn': {
                'name': 'CNN (MobileNetV2)',
                'predicted_class': predicted_class_name_cnn,
                'predicted_class_code': predicted_class_code_cnn,
                'confidence': round(confidence_cnn, 4),
                'scores': scores_cnn
            },
            'model_mamba': {
                'name': 'Mamba-CNN Hybrid',
                'predicted_class': predicted_class_name_mamba,
                'predicted_class_code': predicted_class_code_mamba,
                'confidence': round(confidence_mamba, 4) if confidence_mamba else None,
                'scores': scores_mamba
            } if model_mamba else None,
            'comparison': {
                'agreement': bool(predicted_class_name_cnn == predicted_class_name_mamba) if model_mamba else None,
                'confidence_diff': round(abs(confidence_cnn - confidence_mamba), 4) if model_mamba else None
            },
            'processing_time': processing_time,
            'timestamp': datetime.now().isoformat(),
            'image_info': {
                'filename': filename,
                'size': [int(img_array.shape[1]), int(img_array.shape[2])]
            }
        }
        
        return jsonify(response), 200
        
    except Exception as e:
        # En cas d'erreur, nettoyer le fichier si il existe
        if filepath.exists():
            os.remove(filepath)
        
        return jsonify({
            'success': False,
            'error': str(e),
            'message': 'Erreur lors de la prédiction'
        }), 500

@app.errorhandler(413)
def request_entity_too_large(error):
    """Gestion de l'erreur fichier trop volumineux"""
    return jsonify({
        'error': 'Fichier trop volumineux',
        'message': 'La taille maximale autorisée est 16 MB'
    }), 413

@app.errorhandler(404)
def not_found(error):
    """Gestion erreur 404"""
    return jsonify({
        'error': 'Endpoint non trouvé',
        'message': 'Consultez / pour la liste des endpoints disponibles'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    """Gestion erreur 500"""
    return jsonify({
        'error': 'Erreur interne du serveur',
        'message': str(error)
    }), 500

@app.route('/chat', methods=['POST'])
def chat():
    """
    Endpoint de chat médical avec LLM + RAG
    
    Accepte: JSON avec {"question": "...", "analysis_context": {...}}
    Retourne: JSON avec la réponse de l'assistant
    """
    try:
        # Vérifier que la requête contient du JSON
        if not request.is_json:
            return jsonify({
                'success': False,
                'error': 'Content-Type doit être application/json'
            }), 400
        
        data = request.get_json()
        
        # Vérifier que la question est présente
        if 'question' not in data or not data['question'].strip():
            return jsonify({
                'success': False,
                'error': 'Question manquante ou vide'
            }), 400
        
        question = data['question'].strip()
        analysis_context = data.get('analysis_context', None)
        
        # Obtenir le service de chat
        chat_svc = get_chat()
        
        # Traiter la question
        result = chat_svc.chat(question, analysis_context)
        
        return jsonify(result), 200 if result['success'] else 500
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'response': "Une erreur s'est produite lors du traitement de votre question."
        }), 500

if __name__ == '__main__':
    print("=" * 70)
    print("[OK] API PRETE")
    print("=" * 70)
    print(f"[*] URL: http://localhost:5000")
    print(f"[*] Endpoints:")
    print(f"  GET  /           - Informations sur l'API")
    print(f"  GET  /health     - Statut de sante")
    print(f"  GET  /stats      - Statistiques")
    print(f"  POST /predict    - Prediction d'image")
    print(f"  POST /chat       - Chat medical (LLM + RAG)")
    print("=" * 70)
    print()
    
    # Démarrer le serveur
    app.run(host='0.0.0.0', port=5000, debug=True)
