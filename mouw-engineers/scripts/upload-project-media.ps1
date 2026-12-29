param(
  [Parameter(Mandatory = $true)]
  [string]$Bucket
)

$ErrorActionPreference = "Stop"
$mediaRoot = Join-Path $PSScriptRoot "..\public\project-media"

if (-not (Test-Path -LiteralPath $mediaRoot)) {
  throw "Optimized project media was not found at $mediaRoot. Run python scripts/optimize-project-media.py first."
}

aws s3 sync $mediaRoot "s3://$Bucket/project-media" --delete --cache-control "public,max-age=31536000,immutable"
Write-Host "Uploaded project media to s3://$Bucket/project-media"
