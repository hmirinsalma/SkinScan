using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkinScan.API.Data;
using SkinScan.API.DTOs.Analysis;
using SkinScan.API.Models;
using SkinScan.API.Services;
using System.Text.Json;

namespace SkinScan.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AnalysisController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ImageService _imageService;
    private readonly MLPredictionService _mlPredictionService;
    private readonly ILogger<AnalysisController> _logger;

    public AnalysisController(
        ApplicationDbContext context, 
        ImageService imageService,
        MLPredictionService mlPredictionService,
        ILogger<AnalysisController> logger)
    {
        _context = context;
        _imageService = imageService;
        _mlPredictionService = mlPredictionService;
        _logger = logger;
    }

    /// <summary>
    /// Test upload image to ML Service (DEBUG)
    /// </summary>
    [HttpPost("test-upload-ml")]
    [AllowAnonymous]
    public async Task<ActionResult> TestUploadML(IFormFile image)
    {
        if (image == null || image.Length == 0)
        {
            return BadRequest(new { error = "No image provided" });
        }

        try
        {
            _logger.LogInformation("Test upload: {FileName}, {Size} bytes", image.FileName, image.Length);

            // Test direct HTTP call
            using var httpClient = new HttpClient();
            httpClient.Timeout = TimeSpan.FromSeconds(120);
            
            using var content = new MultipartFormDataContent();
            using var fileStream = image.OpenReadStream();
            using var streamContent = new StreamContent(fileStream);
            
            streamContent.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue(image.ContentType);
            content.Add(streamContent, "file", image.FileName);

            _logger.LogInformation("Calling ML Service at http://127.0.0.1:5000/predict");
            
            var response = await httpClient.PostAsync("http://127.0.0.1:5000/predict", content);
            
            _logger.LogInformation("ML Service responded: {StatusCode}", response.StatusCode);
            
            var responseContent = await response.Content.ReadAsStringAsync();
            
            if (response.IsSuccessStatusCode)
            {
                return Ok(new { success = true, mlResponse = responseContent });
            }
            else
            {
                return StatusCode((int)response.StatusCode, new { success = false, error = responseContent });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Test upload failed");
            return StatusCode(500, new { 
                success = false,
                error = ex.Message, 
                innerError = ex.InnerException?.Message,
                type = ex.GetType().Name,
                stackTrace = ex.StackTrace
            });
        }
    }

    /// <summary>
    /// Test ML Service health (DEBUG)
    /// </summary>
    [HttpGet("test-ml-direct")]
    [AllowAnonymous]
    public async Task<ActionResult> TestMLDirect()
    {
        try
        {
            using var client = new HttpClient();
            client.Timeout = TimeSpan.FromSeconds(5);
            var response = await client.GetAsync("http://127.0.0.1:5000/health");
            var content = await response.Content.ReadAsStringAsync();
            
            return Ok(new { 
                success = true,
                statusCode = (int)response.StatusCode,
                content = content,
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { 
                success = false,
                error = ex.Message, 
                innerError = ex.InnerException?.Message,
                type = ex.GetType().Name,
                stackTrace = ex.StackTrace
            });
        }
    }

    /// <summary>
    /// Test ML Service health (DEBUG)
    /// </summary>
    [HttpGet("ml-health")]
    [AllowAnonymous]
    public async Task<ActionResult> TestMLHealth()
    {
        try
        {
            // Test direct sans passer par le service
            using var client = new HttpClient();
            client.Timeout = TimeSpan.FromSeconds(5);
            var response = await client.GetAsync("http://localhost:5000/health");
            var content = await response.Content.ReadAsStringAsync();
            
            if (response.IsSuccessStatusCode)
            {
                return Ok(new { mlServiceHealthy = true, timestamp = DateTime.UtcNow, response = content });
            }
            else
            {
                return StatusCode(503, new { mlServiceHealthy = false, error = $"ML Service returned {response.StatusCode}" });
            }
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { 
                error = ex.Message, 
                innerError = ex.InnerException?.Message,
                type = ex.GetType().Name
            });
        }
    }

    /// <summary>
    /// Upload et analyse d'une image (Phase 4 - Appel ML service)
    /// </summary>
    [HttpPost("upload")]
    public async Task<ActionResult<AnalysisResponse>> UploadImage(IFormFile image)
    {
        // Récupérer userId depuis JWT
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (userIdClaim == null || !Guid.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized(new { message = "Token invalide" });
        }

        if (image == null || image.Length == 0)
        {
            return BadRequest(new { message = "Aucune image fournie" });
        }

        try
        {
            var analysisId = Guid.NewGuid();
            
            // Lire l'image une seule fois en mémoire pour éviter les problèmes de stream
            byte[] imageBytes;
            using (var memoryStream = new MemoryStream())
            {
                await image.CopyToAsync(memoryStream);
                imageBytes = memoryStream.ToArray();
            }
            
            // ✅ PHASE 4: Appel au service ML (Flask API) avec les bytes en mémoire
            MLPredictionResult prediction;
            try
            {
                // Créer un IFormFile temporaire depuis les bytes
                var imageStream = new MemoryStream(imageBytes);
                var tempFile = new FormFile(imageStream, 0, imageBytes.Length, "file", image.FileName)
                {
                    Headers = image.Headers,
                    ContentType = image.ContentType
                };
                
                prediction = await _mlPredictionService.PredictAsync(tempFile);
            }
            catch (Exception mlEx)
            {
                // Si le service ML échoue, on retourne une erreur explicite
                _logger.LogError(mlEx, "ML Service error");
                return StatusCode(503, new 
                { 
                    message = "Service ML temporairement indisponible", 
                    error = mlEx.Message,
                    innerError = mlEx.InnerException?.Message,
                    hint = "Assurez-vous que l'API Flask est démarrée (python app.py dans ml-service/)"
                });
            }

            // Sauvegarder l'image APRÈS l'analyse ML (utilise les bytes en mémoire)
            var imageStream2 = new MemoryStream(imageBytes);
            var imageToSave = new FormFile(imageStream2, 0, imageBytes.Length, "file", image.FileName)
            {
                Headers = image.Headers,
                ContentType = image.ContentType
            };
            var imageUrl = await _imageService.SaveImageAsync(imageToSave, userId, analysisId);

            // Créer l'analyse en BDD
            var analysis = new Analysis
            {
                Id = analysisId,
                UserId = userId,
                ImageUrl = imageUrl,
                ImageName = image.FileName,
                // CNN Model (default fields for backward compatibility)
                PredictedClass = prediction.PredictedClassCnn,
                Confidence = prediction.ConfidenceCnn,
                ScoresJson = JsonSerializer.Serialize(prediction.ScoresCnn),
                // Mamba Model (new fields)
                PredictedClassMamba = prediction.PredictedClassMamba,
                ConfidenceMamba = prediction.ConfidenceMamba,
                ScoresJsonMamba = prediction.ScoresMamba != null 
                    ? JsonSerializer.Serialize(prediction.ScoresMamba) 
                    : null,
                // Comparison
                ModelsAgree = prediction.ModelsAgree,
                ConfidenceDifference = prediction.ConfidenceDifference,
                // Validation
                ValidationJson = prediction.Validation != null
                    ? JsonSerializer.Serialize(prediction.Validation)
                    : null,
                ProcessingTime = prediction.ProcessingTime,
                CreatedAt = DateTime.UtcNow
            };

            _context.Analyses.Add(analysis);
            await _context.SaveChangesAsync();

            return Ok(new AnalysisResponse
            {
                Id = analysis.Id,
                UserId = analysis.UserId,
                ImageUrl = analysis.ImageUrl,
                ImageName = analysis.ImageName,
                // CNN Model
                PredictedClassCnn = analysis.PredictedClass,
                ConfidenceCnn = analysis.Confidence,
                ScoresCnn = JsonSerializer.Deserialize<Dictionary<string, decimal>>(analysis.ScoresJson) ?? new(),
                // Mamba Model
                PredictedClassMamba = analysis.PredictedClassMamba,
                ConfidenceMamba = analysis.ConfidenceMamba,
                ScoresMamba = !string.IsNullOrEmpty(analysis.ScoresJsonMamba)
                    ? JsonSerializer.Deserialize<Dictionary<string, decimal>>(analysis.ScoresJsonMamba)
                    : null,
                // Comparison
                ModelsAgree = analysis.ModelsAgree,
                ConfidenceDifference = analysis.ConfidenceDifference,
                // Validation
                Validation = !string.IsNullOrEmpty(analysis.ValidationJson)
                    ? JsonSerializer.Deserialize<object>(analysis.ValidationJson)
                    : null,
                ProcessingTime = analysis.ProcessingTime,
                CreatedAt = analysis.CreatedAt
            });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Erreur lors du traitement de l'image", error = ex.Message });
        }
    }

    /// <summary>
    /// Liste des analyses d'un utilisateur
    /// </summary>
    [HttpGet("user")]
    public async Task<ActionResult<List<AnalysisResponse>>> GetUserAnalyses()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (userIdClaim == null || !Guid.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        var analyses = await _context.Analyses
            .Where(a => a.UserId == userId)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

        var response = analyses.Select(a => new AnalysisResponse
        {
            Id = a.Id,
            UserId = a.UserId,
            ImageUrl = a.ImageUrl,
            ImageName = a.ImageName,
            // CNN Model
            PredictedClassCnn = a.PredictedClass,
            ConfidenceCnn = a.Confidence,
            ScoresCnn = JsonSerializer.Deserialize<Dictionary<string, decimal>>(a.ScoresJson) ?? new(),
            // Mamba Model
            PredictedClassMamba = a.PredictedClassMamba,
            ConfidenceMamba = a.ConfidenceMamba,
            ScoresMamba = !string.IsNullOrEmpty(a.ScoresJsonMamba)
                ? JsonSerializer.Deserialize<Dictionary<string, decimal>>(a.ScoresJsonMamba)
                : null,
            // Comparison
            ModelsAgree = a.ModelsAgree,
            ConfidenceDifference = a.ConfidenceDifference,
            // Validation
            Validation = !string.IsNullOrEmpty(a.ValidationJson)
                ? JsonSerializer.Deserialize<object>(a.ValidationJson)
                : null,
            ProcessingTime = a.ProcessingTime,
            CreatedAt = a.CreatedAt
        }).ToList();

        return Ok(response);
    }

    /// <summary>
    /// Détails d'une analyse spécifique
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<AnalysisResponse>> GetAnalysis(Guid id)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (userIdClaim == null || !Guid.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        var analysis = await _context.Analyses
            .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

        if (analysis == null)
        {
            return NotFound(new { message = "Analyse non trouvée" });
        }

        return Ok(new AnalysisResponse
        {
            Id = analysis.Id,
            UserId = analysis.UserId,
            ImageUrl = analysis.ImageUrl,
            ImageName = analysis.ImageName,
            // CNN Model
            PredictedClassCnn = analysis.PredictedClass,
            ConfidenceCnn = analysis.Confidence,
            ScoresCnn = JsonSerializer.Deserialize<Dictionary<string, decimal>>(analysis.ScoresJson) ?? new(),
            // Mamba Model
            PredictedClassMamba = analysis.PredictedClassMamba,
            ConfidenceMamba = analysis.ConfidenceMamba,
            ScoresMamba = !string.IsNullOrEmpty(analysis.ScoresJsonMamba)
                ? JsonSerializer.Deserialize<Dictionary<string, decimal>>(analysis.ScoresJsonMamba)
                : null,
            // Comparison
            ModelsAgree = analysis.ModelsAgree,
            ConfidenceDifference = analysis.ConfidenceDifference,
            // Validation
            Validation = !string.IsNullOrEmpty(analysis.ValidationJson)
                ? JsonSerializer.Deserialize<object>(analysis.ValidationJson)
                : null,
            ProcessingTime = analysis.ProcessingTime,
            CreatedAt = analysis.CreatedAt
        });
    }

    /// <summary>
    /// Supprimer une analyse
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteAnalysis(Guid id)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (userIdClaim == null || !Guid.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        var analysis = await _context.Analyses
            .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

        if (analysis == null)
        {
            return NotFound(new { message = "Analyse non trouvée" });
        }

        // Supprimer l'image du disque
        _imageService.DeleteImage(analysis.ImageUrl);

        // Supprimer de la BDD
        _context.Analyses.Remove(analysis);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Analyse supprimée avec succès" });
    }

    /// <summary>
    /// Statistiques utilisateur
    /// </summary>
    [HttpGet("stats")]
    public async Task<ActionResult> GetUserStats()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (userIdClaim == null || !Guid.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        var analyses = await _context.Analyses
            .Where(a => a.UserId == userId)
            .ToListAsync();

        var stats = new
        {
            totalAnalyses = analyses.Count,
            byClass = analyses.GroupBy(a => a.PredictedClass)
                .Select(g => new { className = g.Key, count = g.Count() })
                .OrderByDescending(x => x.count)
                .ToList(),
            averageConfidence = analyses.Any() ? analyses.Average(a => a.Confidence) : 0,
            lastAnalysisDate = analyses.Any() ? analyses.Max(a => a.CreatedAt) : (DateTime?)null
        };

        return Ok(stats);
    }

    /// <summary>
    /// Santé du service ML
    /// </summary>
    [HttpGet("ml-health")]
    [AllowAnonymous]
    public async Task<ActionResult> GetMLHealth()
    {
        try
        {
            var isHealthy = await _mlPredictionService.IsHealthyAsync();
            
            if (isHealthy)
            {
                return Ok(new { status = "healthy", message = "Service ML opérationnel" });
            }
            else
            {
                return StatusCode(503, new 
                { 
                    status = "unhealthy", 
                    message = "Service ML indisponible",
                    hint = "Démarrez l'API Flask: python app.py dans ml-service/"
                });
            }
        }
        catch (Exception ex)
        {
            return StatusCode(500, new 
            { 
                error = ex.Message,
                innerError = ex.InnerException?.Message,
                stackTrace = ex.StackTrace
            });
        }
    }
}
