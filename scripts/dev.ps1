# Vault7 Local Development Helper (Windows PowerShell)
# Usage: .\scripts\dev.ps1

Write-Host "Starting Vault7 local development instructions..." -ForegroundColor Cyan
Write-Host "1. Backend: cd backend; .\.venv\Scripts\Activate.ps1; uvicorn app.main:app --reload --port 8000"
Write-Host "2. Frontend: cd frontend; npm run dev"
