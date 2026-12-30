# Berkasin Context Menu Installer
# Run as Administrator to register right-click menu entries

# Requires Admin privileges
#Requires -RunAsAdministrator

$AppName = "Berkasin"
$ExePath = "$PSScriptRoot\..\src-tauri\target\release\berkasin.exe"
$IconPath = "$PSScriptRoot\..\src-tauri\icons\icon.ico"

# Check if executable exists
if (-not (Test-Path $ExePath)) {
    Write-Host "Error: Berkasin.exe not found at: $ExePath" -ForegroundColor Red
    Write-Host "Please build the app first with: npm run tauri:build" -ForegroundColor Yellow
    exit 1
}

Write-Host "Installing Berkasin Context Menu..." -ForegroundColor Green

# Registry base path for file associations
$ImageExtensions = @("jpg", "jpeg", "png", "gif", "webp", "bmp")
$PdfExtensions = @("pdf")

# Function to add context menu for extension
function Add-ContextMenu {
    param(
        [string]$Extension,
        [string]$ToolName,
        [string]$ToolId,
        [string]$DisplayName
    )
    
    $RegPath = "Registry::HKEY_CLASSES_ROOT\.$Extension\shell\$AppName$ToolName"
    
    # Create main key
    New-Item -Path $RegPath -Force | Out-Null
    Set-ItemProperty -Path $RegPath -Name "(Default)" -Value $DisplayName
    Set-ItemProperty -Path $RegPath -Name "Icon" -Value $IconPath
    
    # Create command key
    $CommandPath = "$RegPath\command"
    New-Item -Path $CommandPath -Force | Out-Null
    Set-ItemProperty -Path $CommandPath -Name "(Default)" -Value "`"$ExePath`" --file `"%1`" --tool $ToolId"
    
    Write-Host "  Added: $DisplayName for .$Extension" -ForegroundColor Cyan
}

# Add context menu for images
Write-Host "`nRegistering image file handlers..." -ForegroundColor Yellow
foreach ($ext in $ImageExtensions) {
    Add-ContextMenu -Extension $ext -ToolName "Compress" -ToolId "compress" -DisplayName "Kompres dengan Berkasin"
    Add-ContextMenu -Extension $ext -ToolName "Convert" -ToolId "convert" -DisplayName "Konversi Format dengan Berkasin"
    Add-ContextMenu -Extension $ext -ToolName "Resize" -ToolId "resize" -DisplayName "Ubah Ukuran dengan Berkasin"
    Add-ContextMenu -Extension $ext -ToolName "ToPDF" -ToolId "to-pdf" -DisplayName "Ubah ke PDF dengan Berkasin"
    Add-ContextMenu -Extension $ext -ToolName "RemoveBG" -ToolId "remove-bg" -DisplayName "Hapus Background dengan Berkasin"
}

# Add context menu for PDF
Write-Host "`nRegistering PDF file handlers..." -ForegroundColor Yellow
foreach ($ext in $PdfExtensions) {
    Add-ContextMenu -Extension $ext -ToolName "Merge" -ToolId "merge-pdf" -DisplayName "Gabung PDF dengan Berkasin"
}

# Add "Open Berkasin" to all supported files
Write-Host "`nAdding 'Open with Berkasin' entries..." -ForegroundColor Yellow
$AllExtensions = $ImageExtensions + $PdfExtensions
foreach ($ext in $AllExtensions) {
    $RegPath = "Registry::HKEY_CLASSES_ROOT\.$ext\shell\$AppName"
    New-Item -Path $RegPath -Force | Out-Null
    Set-ItemProperty -Path $RegPath -Name "(Default)" -Value "Buka dengan Berkasin"
    Set-ItemProperty -Path $RegPath -Name "Icon" -Value $IconPath
    
    $CommandPath = "$RegPath\command"
    New-Item -Path $CommandPath -Force | Out-Null
    Set-ItemProperty -Path $CommandPath -Name "(Default)" -Value "`"$ExePath`" --file `"%1`""
    
    Write-Host "  Added: Open with Berkasin for .$ext" -ForegroundColor Cyan
}

Write-Host "`n✅ Context menu installed successfully!" -ForegroundColor Green
Write-Host "Right-click on image/PDF files to see Berkasin options." -ForegroundColor White

# Refresh Explorer (optional, may require restart)
Write-Host "`nRefreshing Windows Explorer..." -ForegroundColor Yellow
Stop-Process -Name explorer -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

Write-Host "✅ Done! You may need to restart Explorer if changes don't appear." -ForegroundColor Green
