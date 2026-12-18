# 🌐 API Flask - SkinScan ML Service

API REST pour les prédictions de cancer de peau basée sur le modèle CNN entraîné.

## 📋 Prérequis

```bash
pip install flask flask-cors
```

## 🚀 Démarrage de l'API

### 1. Démarrer le serveur Flask

```powershell
cd ml-service
python app.py
```

L'API sera accessible sur: **http://localhost:5000**

### 2. Tester l'API

Dans un **nouveau terminal** (pendant que l'API tourne):

```powershell
cd ml-service
python test_api.py
```

---

## 📡 Endpoints Disponibles

### **GET /** - Informations sur l'API

Retourne les informations générales sur l'API.

**Réponse:**
```json
{
  "service": "SkinScan ML API",
  "version": "1.0.0",
  "status": "running",
  "model": "skincancer_model_20261118_172929.keras",
  "endpoints": {
    "predict": "/predict (POST)",
    "health": "/health (GET)",
    "stats": "/stats (GET)"
  },
  "classes": [
    "Kératose actinique",
    "Carcinome basocellulaire",
    "Kératose bénigne",
    "Dermatofibrome",
    "Mélanome",
    "Naevus (grain de beauté)",
    "Lésion vasculaire"
  ]
}
```

---

### **GET /health** - Statut de santé

Vérifie que l'API fonctionne correctement.

**Réponse:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "timestamp": "2026-11-18T19:30:00"
}
```

---

### **GET /stats** - Statistiques

Retourne les statistiques d'utilisation de l'API.

**Réponse:**
```json
{
  "total_predictions": 42,
  "start_time": "2026-11-18T19:15:00"
}
```

---

### **POST /predict** - Prédiction d'image

Envoie une image et reçoit la prédiction.

**Requête:**
- **Method:** POST
- **Content-Type:** multipart/form-data
- **Body:** Fichier image avec la clé `file`
- **Extensions autorisées:** `.jpg`, `.jpeg`, `.png`
- **Taille max:** 16 MB

**Exemple avec cURL:**
```bash
curl -X POST -F "file=@image.jpg" http://localhost:5000/predict
```

**Exemple avec Python requests:**
```python
import requests

with open('image.jpg', 'rb') as f:
    files = {'file': f}
    response = requests.post('http://localhost:5000/predict', files=files)
    print(response.json())
```

**Réponse (succès):**
```json
{
  "success": true,
  "predicted_class": "Mélanome",
  "predicted_class_code": "mel",
  "confidence": 0.7834,
  "scores": {
    "Mélanome": 0.7834,
    "Naevus (grain de beauté)": 0.1245,
    "Kératose bénigne": 0.0523,
    "Carcinome basocellulaire": 0.0234,
    "Kératose actinique": 0.0098,
    "Lésion vasculaire": 0.0045,
    "Dermatofibrome": 0.0021
  },
  "processing_time": 1.23,
  "timestamp": "2026-11-18T19:30:15",
  "image_info": {
    "filename": "image.jpg",
    "size": [224, 224]
  }
}
```

**Réponse (erreur - pas de fichier):**
```json
{
  "error": "Aucun fichier fourni",
  "message": "Veuillez envoyer un fichier avec la clé \"file\""
}
```

**Réponse (erreur - extension invalide):**
```json
{
  "error": "Extension non autorisée",
  "message": "Extensions autorisées: png, jpg, jpeg"
}
```

---

## 🔗 Intégration avec le Backend .NET

### Option 1: Backend .NET appelle l'API Flask

Votre backend .NET peut faire des requêtes HTTP vers l'API Flask:

```csharp
using System.Net.Http;
using System.Net.Http.Headers;

public class MLService
{
    private readonly HttpClient _httpClient;
    private const string ML_API_URL = "http://localhost:5000";

    public MLService(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<MLPredictionResponse> PredictAsync(IFormFile imageFile)
    {
        using var content = new MultipartFormDataContent();
        using var fileStream = imageFile.OpenReadStream();
        using var streamContent = new StreamContent(fileStream);
        
        streamContent.Headers.ContentType = new MediaTypeHeaderValue("image/jpeg");
        content.Add(streamContent, "file", imageFile.FileName);

        var response = await _httpClient.PostAsync($"{ML_API_URL}/predict", content);
        response.EnsureSuccessStatusCode();

        var jsonResponse = await response.Content.ReadAsStringAsync();
        return JsonSerializer.Deserialize<MLPredictionResponse>(jsonResponse);
    }
}
```

### Option 2: Frontend appelle directement l'API Flask

Votre frontend React peut aussi appeler directement l'API Flask (CORS activé):

```javascript
const predictImage = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('http://localhost:5000/predict', {
    method: 'POST',
    body: formData,
  });

  const result = await response.json();
  return result;
};
```

---

## 🐛 Débogage

### L'API ne démarre pas

1. Vérifier que le modèle existe:
   ```powershell
   ls models/skincancer_model_*.keras
   ```

2. Vérifier que Flask est installé:
   ```powershell
   pip install flask flask-cors
   ```

### Erreur lors de la prédiction

1. Vérifier le format de l'image (JPG/PNG)
2. Vérifier la taille (<16 MB)
3. Consulter les logs dans le terminal Flask

### Timeout ou lenteur

- Sur CPU, une prédiction prend ~1-2 secondes
- C'est normal sans GPU

---

## 📦 Structure des Fichiers

```
ml-service/
├── app.py                   # Serveur Flask principal
├── test_api.py              # Script de test
├── API_README.md            # Cette documentation
├── models/
│   └── skincancer_model_*.keras
├── data/processed/
│   └── dataset_metadata.json
└── temp_uploads/            # Dossier temporaire (créé auto)
```

---

## 🔒 Sécurité

### Pour la production:

1. **Désactiver le mode debug:**
   ```python
   app.run(host='0.0.0.0', port=5000, debug=False)
   ```

2. **Utiliser un serveur WSGI (Gunicorn ou Waitress):**
   ```bash
   pip install waitress
   waitress-serve --port=5000 app:app
   ```

3. **Ajouter authentification:**
   - Token JWT dans les headers
   - API key

4. **Limiter les requêtes:**
   - Rate limiting avec Flask-Limiter

5. **Configurer CORS proprement:**
   ```python
   CORS(app, origins=["http://localhost:5173", "http://localhost:5114"])
   ```

---

## ✅ Checklist d'Intégration

- [ ] API Flask démarrée et accessible
- [ ] Tests passés avec `test_api.py`
- [ ] Backend .NET peut appeler `/predict`
- [ ] Frontend peut envoyer des images
- [ ] Gestion des erreurs en place
- [ ] Logs configurés
- [ ] CORS configuré pour le frontend
- [ ] Tests end-to-end réalisés

---

## 💡 Prochaines Étapes

1. **Intégrer avec le backend .NET** existant
2. **Modifier le frontend** pour utiliser le vrai ML
3. **Tester end-to-end** avec une vraie image
4. **Déployer** sur un serveur (si nécessaire)

---

**🎯 L'API est maintenant prête à être intégrée dans votre application SkinScan !**
