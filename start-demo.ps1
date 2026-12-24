Write-Host "Starting TalentBridge AI Backend (port 8000) and Frontend (port 5173)..." -ForegroundColor Cyan

$backend = Start-Process -FilePath "$PSScriptRoot\backend\.venv\Scripts\python.exe" `
  -ArgumentList "-m", "uvicorn", "app.main:app", "--port", "8000" `
  -WorkingDirectory "$PSScriptRoot\backend" `
  -PassThru

$frontend = Start-Process -FilePath "npm.cmd" `
  -ArgumentList "run", "dev" `
  -WorkingDirectory "$PSScriptRoot\frontend" `
  -PassThru

Write-Host "Backend PID: $($backend.Id) | Frontend PID: $($frontend.Id)" -ForegroundColor Green
Write-Host "Open http://localhost:5173 in your browser. Press Ctrl+C to stop." -ForegroundColor Yellow

try {
  Wait-Process -Id $backend.Id, $frontend.Id
} finally {
  if (!$backend.HasExited) { Stop-Process -Id $backend.Id -Force }
  if (!$frontend.HasExited) { Stop-Process -Id $frontend.Id -Force }
}
