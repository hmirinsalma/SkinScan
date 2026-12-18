namespace SkinScan.API.DTOs.Chat;

/// <summary>
/// Requête pour le chat médical
/// </summary>
public class ChatRequest
{
    /// <summary>
    /// Question de l'utilisateur
    /// </summary>
    public string Question { get; set; } = string.Empty;

    /// <summary>
    /// Contexte optionnel d'une analyse précédente
    /// </summary>
    public AnalysisContext? AnalysisContext { get; set; }
}

/// <summary>
/// Contexte d'une analyse d'image
/// </summary>
public class AnalysisContext
{
    /// <summary>
    /// Classe prédite (ex: "Mélanome")
    /// </summary>
    public string? PredictedClass { get; set; }

    /// <summary>
    /// Niveau de confiance (0-1)
    /// </summary>
    public double? Confidence { get; set; }

    /// <summary>
    /// Tous les scores de prédiction
    /// </summary>
    public Dictionary<string, double>? Scores { get; set; }
}
