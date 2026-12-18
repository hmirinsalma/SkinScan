using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkinScan.API.DTOs.Chat;
using SkinScan.API.Services;

namespace SkinScan.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ChatController : ControllerBase
{
    private readonly ChatService _chatService;
    private readonly ILogger<ChatController> _logger;

    public ChatController(ChatService chatService, ILogger<ChatController> logger)
    {
        _chatService = chatService;
        _logger = logger;
    }

    /// <summary>
    /// Poser une question à l'assistant médical (LLM + RAG)
    /// </summary>
    /// <param name="request">Question et contexte optionnel d'analyse</param>
    /// <returns>Réponse de l'assistant avec sources</returns>
    [HttpPost("ask")]
    public async Task<ActionResult<ChatResponse>> AskQuestion([FromBody] ChatRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Question))
        {
            return BadRequest(new ChatResponse
            {
                Success = false,
                Error = "La question ne peut pas être vide"
            });
        }

        try
        {
            var response = await _chatService.AskQuestionAsync(request);
            
            if (!response.Success)
            {
                return StatusCode(503, response);
            }

            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erreur lors du traitement de la question: {Question}", request.Question);
            
            return StatusCode(500, new ChatResponse
            {
                Success = false,
                Error = "Une erreur s'est produite lors du traitement de votre question",
                Response = "Désolé, une erreur technique s'est produite. Veuillez réessayer."
            });
        }
    }

    /// <summary>
    /// Vérifier la santé du service de chat
    /// </summary>
    [HttpGet("health")]
    [AllowAnonymous]
    public async Task<ActionResult> GetChatHealth()
    {
        var isHealthy = await _chatService.IsHealthyAsync();
        
        if (isHealthy)
        {
            return Ok(new { status = "healthy", message = "Service de chat opérationnel" });
        }
        else
        {
            return StatusCode(503, new 
            { 
                status = "unhealthy", 
                message = "Service de chat indisponible",
                hint = "Assurez-vous que l'API Flask est démarrée avec le service de chat"
            });
        }
    }
}
