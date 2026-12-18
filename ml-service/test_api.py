"""
Script de test de l'API Flask
Teste l'endpoint /predict avec des images du test set
"""

import requests
import json
from pathlib import Path
import random

# Configuration
API_URL = "http://localhost:5000"
TEST_IMAGES_DIR = Path("data/processed/test")

def test_home():
    """Test endpoint /"""
    print("=" * 70)
    print("TEST 1: Endpoint /")
    print("=" * 70)
    
    response = requests.get(f"{API_URL}/")
    print(f"Status Code: {response.status_code}")
    print(f"Response:")
    print(json.dumps(response.json(), indent=2, ensure_ascii=False))
    print()

def test_health():
    """Test endpoint /health"""
    print("=" * 70)
    print("TEST 2: Endpoint /health")
    print("=" * 70)
    
    response = requests.get(f"{API_URL}/health")
    print(f"Status Code: {response.status_code}")
    print(f"Response:")
    print(json.dumps(response.json(), indent=2, ensure_ascii=False))
    print()

def test_predict(image_path, expected_class=None):
    """Test endpoint /predict"""
    print("=" * 70)
    print(f"TEST 3: Endpoint /predict")
    print("=" * 70)
    print(f"Image: {image_path.name}")
    if expected_class:
        print(f"Classe attendue: {expected_class}")
    
    # Ouvrir le fichier image
    with open(image_path, 'rb') as f:
        files = {'file': (image_path.name, f, 'image/jpeg')}
        response = requests.post(f"{API_URL}/predict", files=files)
    
    print(f"Status Code: {response.status_code}")
    
    if response.status_code == 200:
        result = response.json()
        print(f"\n✅ Prédiction réussie!")
        print(f"  Classe prédite: {result['predicted_class']}")
        print(f"  Confiance: {result['confidence']:.2%}")
        print(f"  Temps de traitement: {result['processing_time']}s")
        
        print(f"\n📊 Scores détaillés:")
        sorted_scores = sorted(result['scores'].items(), key=lambda x: x[1], reverse=True)
        for class_name, score in sorted_scores:
            bar = "█" * int(score * 50)
            print(f"  {class_name:30s} {score:.4f} {bar}")
        
        if expected_class:
            correct = expected_class.lower() in result['predicted_class'].lower()
            print(f"\n{'✅' if correct else '❌'} Prédiction {'correcte' if correct else 'incorrecte'}")
    else:
        print(f"\n❌ Erreur:")
        print(json.dumps(response.json(), indent=2, ensure_ascii=False))
    
    print()

def test_stats():
    """Test endpoint /stats"""
    print("=" * 70)
    print("TEST 4: Endpoint /stats")
    print("=" * 70)
    
    response = requests.get(f"{API_URL}/stats")
    print(f"Status Code: {response.status_code}")
    print(f"Response:")
    print(json.dumps(response.json(), indent=2, ensure_ascii=False))
    print()

def test_error_no_file():
    """Test erreur: pas de fichier"""
    print("=" * 70)
    print("TEST 5: Erreur - Pas de fichier")
    print("=" * 70)
    
    response = requests.post(f"{API_URL}/predict")
    print(f"Status Code: {response.status_code}")
    print(f"Response:")
    print(json.dumps(response.json(), indent=2, ensure_ascii=False))
    print()

def test_error_wrong_extension():
    """Test erreur: mauvaise extension"""
    print("=" * 70)
    print("TEST 6: Erreur - Mauvaise extension")
    print("=" * 70)
    
    # Créer un faux fichier .txt
    fake_file = Path("temp_uploads/test.txt")
    fake_file.parent.mkdir(exist_ok=True)
    fake_file.write_text("fake image")
    
    with open(fake_file, 'rb') as f:
        files = {'file': ('test.txt', f, 'text/plain')}
        response = requests.post(f"{API_URL}/predict", files=files)
    
    print(f"Status Code: {response.status_code}")
    print(f"Response:")
    print(json.dumps(response.json(), indent=2, ensure_ascii=False))
    
    # Nettoyer
    fake_file.unlink()
    print()

def main():
    """Fonction principale"""
    print("\n" + "=" * 70)
    print("🧪 TESTS DE L'API FLASK - SKINSCAN ML")
    print("=" * 70 + "\n")
    
    try:
        # Test 1: Home
        test_home()
        
        # Test 2: Health
        test_health()
        
        # Test 3: Predict avec des images réelles
        if TEST_IMAGES_DIR.exists():
            # Prendre une image aléatoire de chaque classe
            for class_dir in TEST_IMAGES_DIR.iterdir():
                if class_dir.is_dir():
                    images = list(class_dir.glob("*.jpg"))
                    if images:
                        random_image = random.choice(images)
                        test_predict(random_image, expected_class=class_dir.name)
                        break  # Tester seulement une image pour commencer
        else:
            print("⚠️  Dossier test non trouvé, test de prédiction ignoré")
            print()
        
        # Test 4: Stats
        test_stats()
        
        # Test 5: Erreur - pas de fichier
        test_error_no_file()
        
        # Test 6: Erreur - mauvaise extension
        test_error_wrong_extension()
        
        print("=" * 70)
        print("✅ TOUS LES TESTS TERMINÉS")
        print("=" * 70)
        
    except requests.exceptions.ConnectionError:
        print("❌ ERREUR: Impossible de se connecter à l'API")
        print("Assurez-vous que l'API Flask est démarrée:")
        print("  python app.py")
        print()
    except Exception as e:
        print(f"❌ ERREUR INATTENDUE: {e}")
        print()

if __name__ == "__main__":
    main()
