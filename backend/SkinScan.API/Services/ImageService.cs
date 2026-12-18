namespace SkinScan.API.Services;

public class ImageService
{
    private readonly string _uploadsPath;
    private readonly IWebHostEnvironment _environment;

    public ImageService(IWebHostEnvironment environment)
    {
        _environment = environment;
        _uploadsPath = Path.Combine(_environment.ContentRootPath, "uploads");
        
        // Créer dossier uploads s'il n'existe pas
        if (!Directory.Exists(_uploadsPath))
        {
            Directory.CreateDirectory(_uploadsPath);
        }
    }

    public async Task<string> SaveImageAsync(IFormFile file, Guid userId, Guid analysisId)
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

        // Créer dossier utilisateur
        var userFolder = Path.Combine(_uploadsPath, userId.ToString());
        if (!Directory.Exists(userFolder))
        {
            Directory.CreateDirectory(userFolder);
        }

        // Nom du fichier: analysisId + extension
        var fileName = $"{analysisId}{extension}";
        var filePath = Path.Combine(userFolder, fileName);

        // Sauvegarder le fichier
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Retourner le chemin relatif
        return $"uploads/{userId}/{fileName}";
    }

    public bool DeleteImage(string imageUrl)
    {
        try
        {
            var fullPath = Path.Combine(_environment.ContentRootPath, imageUrl);
            if (File.Exists(fullPath))
            {
                File.Delete(fullPath);
                return true;
            }
            return false;
        }
        catch
        {
            return false;
        }
    }
}
