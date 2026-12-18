using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using SkinScan.API.DTOs.Chat;

namespace SkinScan.API.Services;

/// <summary>
/// Service pour communiquer avec l'assistant médical (LLM + RAG)
/// </summary>
public class ChatService
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<ChatService> _logger;
    private const string ML_API_URL = "http://localhost:5000";

    public ChatService(HttpClient httpClient, ILogger<ChatService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
    }

    /// <summary>
    /// Poser une question à l'assistant médical
    /// </summary>
    public async Task<ChatResponse> AskQuestionAsync(ChatRequest request)
    {
        try
        {
            _logger.LogInformation("Question pour l'assistant: {Question}", request.Question);

            // Préparer la requête Flask
            var flaskRequest = new
            {
                question = request.Question,
                analysis_context = request.AnalysisContext != null ? new
                {
                    predicted_class = request.AnalysisContext.PredictedClass,
                    confidence = request.AnalysisContext.Confidence,
                    scores = request.AnalysisContext.Scores
                } : null
            };

            var jsonContent = JsonSerializer.Serialize(flaskRequest);
            var content = new StringContent(jsonContent, Encoding.UTF8, "application/json");

            // Appeler l'API Flask
            var response = await _httpClient.PostAsync($"{ML_API_URL}/chat", content);

            if (!response.IsSuccessStatusCode)
            {
                var errorContent = await response.Content.ReadAsStringAsync();
                _logger.LogError("Erreur API Chat: {StatusCode} - {Error}", response.StatusCode, errorContent);
                
                return new ChatResponse
                {
                    Success = false,
                    Error = "Service de chat temporairement indisponible",
                    Response = "Désolé, je ne peux pas répondre pour le moment. Veuillez réessayer."
                };
            }

            // Parser la réponse
            var jsonResponse = await response.Content.ReadAsStringAsync();
            var flaskResponse = JsonSerializer.Deserialize<FlaskChatResponse>(jsonResponse, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            if (flaskResponse == null)
            {
                throw new Exception("Réponse Chat API invalide");
            }

            _logger.LogInformation("Réponse de l'assistant reçue (sources: {SourceCount})", 
                flaskResponse.Sources?.Count ?? 0);

            return new ChatResponse
            {
                Success = flaskResponse.Success,
                Response = flaskResponse.Response,
                Sources = flaskResponse.Sources ?? new List<string>(),
                Error = flaskResponse.Error,
                ProcessingTime = flaskResponse.ProcessingTime
            };
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Erreur de connexion au service de chat");
            return new ChatResponse
            {
                Success = false,
                Error = "Service de chat indisponible",
                Response = "Le service de chat est temporairement indisponible. Assurez-vous que l'API Flask est démarrée."
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erreur lors de la communication avec l'assistant");
            return new ChatResponse
            {
                Success = false,
                Error = ex.Message,
                Response = "Une erreur s'est produite. Veuillez réessayer."
            };
        }
    }

    /// <summary>
    /// Vérifie la santé du service de chat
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
/// Réponse de l'API Flask Chat
/// </summary>
internal class FlaskChatResponse
{
    [JsonPropertyName("success")]
    public bool Success { get; set; }

    [JsonPropertyName("response")]
    public string Response { get; set; } = string.Empty;

    [JsonPropertyName("sources")]
    public List<string>? Sources { get; set; }

    [JsonPropertyName("error")]
    public string? Error { get; set; }

    [JsonPropertyName("processing_time")]
    public double? ProcessingTime { get; set; }
}
