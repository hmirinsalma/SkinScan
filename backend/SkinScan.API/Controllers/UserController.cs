using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkinScan.API.Data;
using SkinScan.API.Services;
using System.Security.Claims;

namespace SkinScan.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UserController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ImageService _imageService;
    private readonly ILogger<UserController> _logger;

    public UserController(
        ApplicationDbContext context,
        ImageService imageService,
        ILogger<UserController> logger)
    {
        _context = context;
        _imageService = imageService;
        _logger = logger;
    }

    /// <summary>
    /// Obtenir le profil de l'utilisateur connecté
    /// </summary>
    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile()
    {
        var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(userEmail))
        {
            return Unauthorized();
        }

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == userEmail);
        if (user == null)
        {
            return NotFound();
        }

        return Ok(new
        {
            id = user.Id,
            email = user.Email,
            firstName = user.FirstName,
            lastName = user.LastName,
            avatarUrl = user.AvatarUrl,
            createdAt = user.CreatedAt,
            updatedAt = user.UpdatedAt
        });
    }

    /// <summary>
    /// Mettre à jour le profil utilisateur
    /// </summary>
    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequest request)
    {
        var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(userEmail))
        {
            return Unauthorized();
        }

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == userEmail);
        if (user == null)
        {
            return NotFound();
        }

        // Mettre à jour les champs
        if (!string.IsNullOrWhiteSpace(request.FirstName))
            user.FirstName = request.FirstName;
        
        if (!string.IsNullOrWhiteSpace(request.LastName))
            user.LastName = request.LastName;

        user.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Profil mis à jour avec succès",
            user = new
            {
                id = user.Id,
                email = user.Email,
                firstName = user.FirstName,
                lastName = user.LastName,
                avatarUrl = user.AvatarUrl
            }
        });
    }

    /// <summary>
    /// Upload avatar utilisateur
    /// </summary>
    [HttpPost("avatar")]
    public async Task<IActionResult> UploadAvatar([FromForm] IFormFile file)
    {
        var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(userEmail))
        {
            return Unauthorized();
        }

        if (file == null || file.Length == 0)
        {
            return BadRequest(new { message = "Aucun fichier fourni" });
        }

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == userEmail);
        if (user == null)
        {
            return NotFound();
        }

        try
        {
            // Supprimer l'ancien avatar si existe
            if (!string.IsNullOrEmpty(user.AvatarUrl))
            {
                _imageService.DeleteImage(user.AvatarUrl);
            }

            // Sauvegarder le nouvel avatar
            var avatarPath = await SaveAvatarAsync(file, user.Id);
            user.AvatarUrl = avatarPath;
            user.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            _logger.LogInformation("Avatar uploaded for user {UserId}", user.Id);

            return Ok(new
            {
                message = "Avatar mis à jour avec succès",
                avatarUrl = avatarPath
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading avatar for user {UserEmail}", userEmail);
            return StatusCode(500, new { message = "Erreur lors de l'upload de l'avatar" });
        }
    }

    private async Task<string> SaveAvatarAsync(IFormFile file, Guid userId)
    {
        // Vérifier l'extension
        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

        if (!allowedExtensions.Contains(extension))
        {
            throw new InvalidOperationException("Format de fichier non supporté. Utilisez JPG, JPEG ou PNG.");
        }

        // Vérifier la taille (max 5MB)
        if (file.Length > 5 * 1024 * 1024)
        {
            throw new InvalidOperationException("Le fichier dépasse la taille maximale de 5MB.");
        }

        // Créer le dossier avatars
        var uploadsPath = Path.Combine(Directory.GetCurrentDirectory(), "uploads", "avatars");
        if (!Directory.Exists(uploadsPath))
        {
            Directory.CreateDirectory(uploadsPath);
        }

        // Nom du fichier: userId + extension
        var fileName = $"{userId}{extension}";
        var filePath = Path.Combine(uploadsPath, fileName);

        // Sauvegarder le fichier
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Retourner le chemin relatif
        return $"uploads/avatars/{fileName}";
    }
}

public class UpdateProfileRequest
{
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
}
