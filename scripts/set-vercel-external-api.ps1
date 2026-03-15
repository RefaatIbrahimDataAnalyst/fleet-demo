param(
  [Parameter(Mandatory = $true)]
  [string]$ExternalApiBase
)

$ErrorActionPreference = "Stop"

Write-Host "Setting EXTERNAL_API_BASE for Vercel production..."

# Remove existing variable if present (ignore failure when variable does not exist).
try {
  $null = $ExternalApiBase | npx vercel env rm EXTERNAL_API_BASE production --yes
} catch {
  Write-Host "EXTERNAL_API_BASE did not exist in production (this is OK)."
}

$null = $ExternalApiBase | npx vercel env add EXTERNAL_API_BASE production

Write-Host "Triggering fresh production deploy..."
npx vercel --prod --yes

Write-Host "Done. EXTERNAL_API_BASE has been applied."
