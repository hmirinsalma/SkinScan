# Script de vérification du dataset HAM10000

Write-Host "🔍 Vérification du dataset HAM10000..." -ForegroundColor Cyan
Write-Host ""

$rawPath = "data\raw"

# Vérifier si le dossier raw existe
if (-not (Test-Path $rawPath)) {
    Write-Host "❌ Le dossier data\raw n'existe pas!" -ForegroundColor Red
    exit 1
}

# Compter les fichiers
$part1Path = "$rawPath\HAM10000_images_part_1"
$part2Path = "$rawPath\HAM10000_images_part_2"
$metadataPath = "$rawPath\HAM10000_metadata.csv"

$part1Count = 0
$part2Count = 0

if (Test-Path $part1Path) {
    $part1Count = (Get-ChildItem $part1Path -Filter *.jpg).Count
    Write-Host "✅ HAM10000_images_part_1: $part1Count images" -ForegroundColor Green
} else {
    Write-Host "❌ HAM10000_images_part_1 non trouvé" -ForegroundColor Red
}

if (Test-Path $part2Path) {
    $part2Count = (Get-ChildItem $part2Path -Filter *.jpg).Count
    Write-Host "✅ HAM10000_images_part_2: $part2Count images" -ForegroundColor Green
} else {
    Write-Host "❌ HAM10000_images_part_2 non trouvé" -ForegroundColor Red
}

if (Test-Path $metadataPath) {
    $lines = (Get-Content $metadataPath).Count
    Write-Host "✅ HAM10000_metadata.csv: $lines lignes" -ForegroundColor Green
} else {
    Write-Host "❌ HAM10000_metadata.csv non trouvé" -ForegroundColor Red
}

Write-Host ""
$totalImages = $part1Count + $part2Count
Write-Host "📊 Total images: $totalImages / 10015" -ForegroundColor Cyan

if ($totalImages -eq 10015) {
    Write-Host "🎉 Dataset complet! Vous pouvez passer à l'étape 2." -ForegroundColor Green
} elseif ($totalImages -gt 0) {
    Write-Host "⚠️  Dataset partiel ($totalImages images). Continuez le téléchargement." -ForegroundColor Yellow
} else {
    Write-Host "❌ Aucune image trouvée. Téléchargez et extrayez le dataset." -ForegroundColor Red
}

Write-Host ""
Write-Host "Appuyez sur une touche pour continuer..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
