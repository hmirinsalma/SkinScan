using System.Text.Json;
using System.Text.Json.Serialization;

namespace SkinScan.API.Services;

/// <summary>
/// Service pour appeler l'API Flask ML
/// </summary>
public class MLPredictionService
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<MLPredictionService> _logger;
    private const string ML_API_URL = "http://127.0.0.1:5000";

    public MLPredictionService(HttpClient httpClient, ILogger<MLPredictionService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
    }

    /// <summary>
    /// Fait une prédiction ML sur une image
    /// </summary>
    public async Task<MLPredictionResult> PredictAsync(IFormFile imageFile)
    {
        try
        {
            _logger.LogInformation("Appel à l'API ML pour prédiction: {FileName}", imageFile.FileName);

            // Préparer le multipart/form-data
            using var content = new MultipartFormDataContent();
            using var fileStream = imageFile.OpenReadStream();
            using var streamContent = new StreamContent(fileStream);

            streamContent.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue(imageFile.ContentType);
            content.Add(streamContent, "file", imageFile.FileName);

            // Appeler l'API Flask
            var response = await _httpClient.PostAsync($"{ML_API_URL}/predict", content);

            if (!response.IsSuccessStatusCode)
            {
                var errorContent = await response.Content.ReadAsStringAsync();
                _logger.LogError("Erreur API ML: {StatusCode} - {Error}", response.StatusCode, errorContent);
                throw new Exception($"Erreur ML API: {response.StatusCode}");
            }

            // Parser la réponse
            var jsonResponse = await response.Content.ReadAsStringAsync();
            var mlResponse = JsonSerializer.Deserialize<MLApiResponse>(jsonResponse, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            if (mlResponse == null || !mlResponse.Success)
            {
                throw new Exception("Réponse ML API invalide");
            }

            // Vérifier si on a le nouveau format dual-model ou l'ancien format
            bool isDualModel = mlResponse.ModelCnn != null;

            if (isDualModel)
            {
                // Nouveau format avec 2 modèles
                _logger.LogInformation("Prédiction dual-model réussie: CNN={CnnClass} ({CnnConf:P2}), Mamba={MambaClass} ({MambaConf:P2})",
                    mlResponse.ModelCnn!.PredictedClass, 
                    mlResponse.ModelCnn.Confidence ?? 0,
                    mlResponse.ModelMamba?.PredictedClass ?? "N/A",
                    mlResponse.ModelMamba?.Confidence ?? 0);

                return new MLPredictionResult
                {
                    // CNN Model
                    PredictedClassCnn = mlResponse.ModelCnn!.PredictedClass ?? string.Empty,
                    ConfidenceCnn = (decimal)(mlResponse.ModelCnn.Confidence ?? 0),
                    ScoresCnn = mlResponse.ModelCnn.Scores?.ToDictionary(
                        kvp => kvp.Key,
                        kvp => (decimal)kvp.Value
                    ) ?? new Dictionary<string, decimal>(),

                    // Mamba Model (if available)
                    PredictedClassMamba = mlResponse.ModelMamba?.PredictedClass,
                    ConfidenceMamba = mlResponse.ModelMamba?.Confidence.HasValue == true 
                        ? (decimal)mlResponse.ModelMamba.Confidence.Value 
                        : null,
                    ScoresMamba = mlResponse.ModelMamba?.Scores?.ToDictionary(
                        kvp => kvp.Key,
                        kvp => (decimal)kvp.Value
                    ),

                    // Comparison
                    ModelsAgree = mlResponse.Comparison?.Agreement,
                    ConfidenceDifference = mlResponse.Comparison?.ConfidenceDiff.HasValue == true
                        ? (decimal)mlResponse.Comparison.ConfidenceDiff.Value
                        : null,

                    // Validation
                    Validation = mlResponse.Validation,

                    ProcessingTime = (decimal)mlResponse.ProcessingTime
                };
            }
            else
            {
                // Ancien format (backward compatibility)
                _logger.LogInformation("Prédiction single-model réussie: {Class} ({Confidence:P2})",
                    mlResponse.PredictedClass, mlResponse.Confidence);

                return new MLPredictionResult
                {
                    PredictedClassCnn = mlResponse.PredictedClass ?? string.Empty,
                    ConfidenceCnn = (decimal)(mlResponse.Confidence ?? 0),
                    ScoresCnn = mlResponse.Scores?.ToDictionary(
                        kvp => kvp.Key,
                        kvp => (decimal)kvp.Value
                    ) ?? new Dictionary<string, decimal>(),
                    ProcessingTime = (decimal)mlResponse.ProcessingTime
                };
            }
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Erreur de connexion à l'API ML");
            throw new Exception("Service ML indisponible. Vérifiez que l'API Flask est démarrée.", ex);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erreur lors de la prédiction ML");
            throw;
        }
    }

    /// <summary>
    /// Vérifie la santé de l'API ML
    /// </summary>
    public async Task<bool> IsHealthyAsync()
    {
        try
        {
            var response = await _httpClient.GetAsync($"{ML_API_URL}/health");
            return response.IsSuccessStatusCode;
        }
        catch
        {
            return false;
        }
    }
}

/// <summary>
/// Réponse de l'API Flask ML (Dual Model Support)
/// </summary>
public class MLApiResponse
{
    [JsonPropertyName("success")]
    public bool Success { get; set; }

    // Legacy fields (backward compatibility)
    [JsonPropertyName("predicted_class")]
    public string? PredictedClass { get; set; }

    [JsonPropertyName("predicted_class_code")]
    public string? PredictedClassCode { get; set; }

    [JsonPropertyName("confidence")]
    public double? Confidence { get; set; }

    [JsonPropertyName("scores")]
    public Dictionary<string, double>? Scores { get; set; }

    // New dual-model fields
    [JsonPropertyName("model_cnn")]
    public ModelPrediction? ModelCnn { get; set; }

    [JsonPropertyName("model_mamba")]
    public ModelPrediction? ModelMamba { get; set; }

    [JsonPropertyName("comparison")]
    public ModelComparison? Comparison { get; set; }

    [JsonPropertyName("validation")]
    public object? Validation { get; set; }

    [JsonPropertyName("processing_time")]
    public double ProcessingTime { get; set; }

    [JsonPropertyName("timestamp")]
    public string Timestamp { get; set; } = string.Empty;

    [JsonPropertyName("image_info")]
    public ImageInfo? ImageInfo { get; set; }
}

/// <summary>
/// Prédiction d'un modèle individuel
/// </summary>
public class ModelPrediction
{
    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("predicted_class")]
    public string? PredictedClass { get; set; }

    [JsonPropertyName("predicted_class_code")]
    public string? PredictedClassCode { get; set; }

    [JsonPropertyName("confidence")]
    public double? Confidence { get; set; }

    [JsonPropertyName("scores")]
    public Dictionary<string, double>? Scores { get; set; }
}

/// <summary>
/// Comparaison entre les 2 modèles
/// </summary>
public class ModelComparison
{
    [JsonPropertyName("agreement")]
    public bool? Agreement { get; set; }

    [JsonPropertyName("confidence_diff")]
    public double? ConfidenceDiff { get; set; }
}

public class ImageInfo
{
    [JsonPropertyName("filename")]
    public string Filename { get; set; } = string.Empty;

    [JsonPropertyName("size")]
    public int[] Size { get; set; } = Array.Empty<int>();
}

/// <summary>
/// Résultat de prédiction ML (format interne avec dual model support)
/// </summary>
public class MLPredictionResult
{
    // CNN Model (always present)
    public string PredictedClassCnn { get; set; } = string.Empty;
    public decimal ConfidenceCnn { get; set; }
    public Dictionary<string, decimal> ScoresCnn { get; set; } = new();

    // Mamba Model (optional)
    public string? PredictedClassMamba { get; set; }
    public decimal? ConfidenceMamba { get; set; }
    public Dictionary<string, decimal>? ScoresMamba { get; set; }

    // Comparison
    public bool? ModelsAgree { get; set; }
    public decimal? ConfidenceDifference { get; set; }

    // Validation
    public object? Validation { get; set; }

    public decimal ProcessingTime { get; set; }

    // Legacy properties for backward compatibility (map to CNN model)
    [Obsolete("Use PredictedClassCnn instead")]
    public string PredictedClass => PredictedClassCnn;
    
    [Obsolete("Use ConfidenceCnn instead")]
    public decimal Confidence => ConfidenceCnn;
    
    [Obsolete("Use ScoresCnn instead")]
    public Dictionary<string, decimal> Scores => ScoresCnn;
}
