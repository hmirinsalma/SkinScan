namespace SkinScan.API.DTOs.Analysis;

public class AnalysisResponse
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string? ImageName { get; set; }
    
    // CNN Model predictions (always present)
    public string PredictedClassCnn { get; set; } = string.Empty;
    public decimal ConfidenceCnn { get; set; }
    public Dictionary<string, decimal> ScoresCnn { get; set; } = new();
    
    // Mamba Model predictions (optional)
    public string? PredictedClassMamba { get; set; }
    public decimal? ConfidenceMamba { get; set; }
    public Dictionary<string, decimal>? ScoresMamba { get; set; }
    
    // Comparison
    public bool? ModelsAgree { get; set; }
    public decimal? ConfidenceDifference { get; set; }
    
    // Validation results
    public object? Validation { get; set; }
    
    public decimal? ProcessingTime { get; set; }
    public DateTime CreatedAt { get; set; }
    
    // Legacy properties for backward compatibility
    [Obsolete("Use PredictedClassCnn instead")]
    public string PredictedClass => PredictedClassCnn;
    
    [Obsolete("Use ConfidenceCnn instead")]
    public decimal Confidence => ConfidenceCnn;
    
    [Obsolete("Use ScoresCnn instead")]
    public Dictionary<string, decimal> Scores => ScoresCnn;
}
