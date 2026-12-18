namespace SkinScan.API.Models;

public class Analysis
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string? ImageName { get; set; }
    
    // CNN Model predictions (always present) - kept as default fields for backward compatibility
    public string PredictedClass { get; set; } = string.Empty;  // Maps to CNN prediction
    public decimal Confidence { get; set; }  // Maps to CNN confidence
    public string ScoresJson { get; set; } = "{}";  // Maps to CNN scores
    
    // Mamba Model predictions (optional - new fields)
    public string? PredictedClassMamba { get; set; }
    public decimal? ConfidenceMamba { get; set; }
    public string? ScoresJsonMamba { get; set; }
    
    // Comparison metadata
    public bool? ModelsAgree { get; set; }
    public decimal? ConfidenceDifference { get; set; }
    
    // Validation results (JSON string containing validation checks)
    public string? ValidationJson { get; set; }
    
    public decimal? ProcessingTime { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    public User? User { get; set; }
}
