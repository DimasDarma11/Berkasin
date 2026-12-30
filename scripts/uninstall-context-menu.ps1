# Berkasin Context Menu Uninstaller
# Run as Administrator to remove right-click menu entries

# Requires Admin privileges
#Requires -RunAsAdministrator

$AppName = "Berkasin"

Write-Host "Uninstalling Berkasin Context Menu..." -ForegroundColor Yellow

# Extensions to clean
$ImageExtensions = @("jpg", "jpeg", "png", "gif", "webp", "bmp")
$PdfExtensions = @("pdf")
$AllExtensions = $ImageExtensions + $PdfExtensions

# Tools to remove
$Tools = @("Compress", "Convert", "Resize", "ToPDF", "RemoveBG", "Merge", "")

$removed = 0

foreach ($ext in $AllExtensions) {
    foreach ($tool in $Tools) {
        $suffix = if ($tool) { $tool } else { "" }
        $RegPath = "Registry::HKEY_CLASSES_ROOT\.$ext\shell\$AppName$suffix"
        
        if (Test-Path $RegPath) {
            Remove-Item -Path $RegPath -Recurse -Force -ErrorAction SilentlyContinue
            Write-Host "  Removed: $AppName$suffix from .$ext" -ForegroundColor Cyan
            $removed++
        }
    }
}

if ($removed -gt 0) {
    Write-Host "`n✅ Successfully removed $removed context menu entries." -ForegroundColor Green
    
    # Refresh Explorer
    Write-Host "`nRefreshing Windows Explorer..." -ForegroundColor Yellow
    Stop-Process -Name explorer -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
    
    Write-Host "✅ Done! Context menu entries have been removed." -ForegroundColor Green
} else {
    Write-Host "`nNo Berkasin context menu entries found." -ForegroundColor Yellow
}
