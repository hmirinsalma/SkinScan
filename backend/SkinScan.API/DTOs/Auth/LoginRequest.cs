using System.ComponentModel.DataAnnotations;

namespace SkinScan.API.DTOs.Auth;

public class LoginRequest
{
    [Required(ErrorMessage = "Email est requis")]
    [EmailAddress(ErrorMessage = "Format email invalide")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Mot de passe est requis")]
    public string Password { get; set; } = string.Empty;
}
