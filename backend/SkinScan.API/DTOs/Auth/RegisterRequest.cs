using System.ComponentModel.DataAnnotations;

namespace SkinScan.API.DTOs.Auth;

public class RegisterRequest
{
    [Required(ErrorMessage = "Email est requis")]
    [EmailAddress(ErrorMessage = "Format email invalide")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Mot de passe est requis")]
    [MinLength(6, ErrorMessage = "Le mot de passe doit contenir au moins 6 caractères")]
    public string Password { get; set; } = string.Empty;

    public string? FirstName { get; set; }
    public string? LastName { get; set; }
}
