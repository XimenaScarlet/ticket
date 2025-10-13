while ($true) {
    git add .
    $date = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    git commit -m "Auto commit $date" 2>$null
    git push origin main
    Start-Sleep -Seconds 60
}
