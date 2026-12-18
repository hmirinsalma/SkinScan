namespace SkinScan.API.DTOs.Chat;

/// <summary>
/// Réponse du chat médical
/// </summary>
public class ChatResponse
{
    /// <summary>
    /// Indique si la requête a réussi
    /// </summary>
    public bool Success { get; set; }

    /// <summary>
    /// Réponse de l'assistant médical
    /// </summary>
    public string Response { get; set; } = string.Empty;

    /// <summary>
    /// Sources utilisées pour générer la réponse (fichiers de la base de connaissances)
    /// </summary>
    public List<string> Sources { get; set; } = new();

    /// <summary>
    /// Message d'erreur en cas d'échec
    /// </summary>
    public string? Error { get; set; }

    /// <summary>
    /// Temps de traitement en secondes
    /// </summary>
    public double? ProcessingTime { get; set; }
}
