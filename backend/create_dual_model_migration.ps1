# Script pour créer la migration Dual Model Support
# Exécuter depuis: backend\

Write-Host "=" -NoNewline; Write-Host ("=" * 69)
Write-Host "🔄 Création migration Dual Model Support"
Write-Host "=" -NoNewline; Write-Host ("=" * 69)
Write-Host ""

# Naviguer vers le projet API
Set-Location -Path "SkinScan.API"

# Créer la migration
Write-Host "📝 Création de la migration..."
dotnet ef migrations add AddDualModelSupport --verbose

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Migration créée avec succès!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📋 Prochaines étapes:" -ForegroundColor Yellow
    Write-Host "  1. Vérifier la migration dans Migrations/"
    Write-Host "  2. Appliquer avec: dotnet ef database update"
    Write-Host "  3. Ou démarrer l'application (migration auto avec MigrateOnStartup)"
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "❌ Erreur lors de la création de la migration" -ForegroundColor Red
    Write-Host ""
}

# Revenir au dossier parent
Set-Location -Path ".."
