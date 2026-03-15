param(
  [string]$BaseUrl = "https://vehicle-fleet-project.vercel.app"
)

$ErrorActionPreference = "Stop"

Write-Host "Verifying production deployment at $BaseUrl"

$homeResponse = Invoke-WebRequest "$BaseUrl/" -UseBasicParsing
$login = Invoke-WebRequest "$BaseUrl/login" -UseBasicParsing
$dash = Invoke-WebRequest "$BaseUrl/dashboard" -UseBasicParsing
$health = Invoke-WebRequest "$BaseUrl/api/health" -UseBasicParsing

$body = @{ username = "admin"; password = "admin123" } | ConvertTo-Json
$auth = Invoke-WebRequest "$BaseUrl/api/auth/login" -Method POST -ContentType "application/json" -Body $body -UseBasicParsing

Write-Host "Home: $($homeResponse.StatusCode)"
Write-Host "Login: $($login.StatusCode)"
Write-Host "Dashboard: $($dash.StatusCode)"
Write-Host "Health: $($health.StatusCode)"
Write-Host "Auth: $($auth.StatusCode)"

if ($homeResponse.StatusCode -ne 200 -or $login.StatusCode -ne 200 -or $dash.StatusCode -ne 200 -or $health.StatusCode -ne 200 -or $auth.StatusCode -ne 200) {
  throw "One or more production checks failed."
}

Write-Host "All production checks passed."
