$ErrorActionPreference = 'Stop'
$fichier = Join-Path $env:USERPROFILE 'samacommande-secrets.json'

if (-not (Test-Path $fichier)) {
    $pepper = $env:APP_SECURITY_PIN_PEPPER
    if (-not $pepper) { $pepper = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N') }
    $jwt = $env:APP_SECURITY_JWT_SECRET
    if (-not $jwt) { $jwt = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N') }
    @{ pepper = $pepper; jwt = $jwt } | ConvertTo-Json | Set-Content $fichier
    Write-Host "Secrets enregistres dans $fichier"
}

$secrets = Get-Content $fichier -Raw | ConvertFrom-Json
$mdp = Read-Host 'Mot de passe PostgreSQL' -AsSecureString

$env:SPRING_DATASOURCE_URL = 'jdbc:postgresql://localhost:5432/samacommande_dev'
$env:SPRING_DATASOURCE_USERNAME = 'sama_app'
$env:SPRING_DATASOURCE_PASSWORD = [System.Net.NetworkCredential]::new('', $mdp).Password
$env:APP_SECURITY_PIN_PEPPER = $secrets.pepper
$env:APP_SECURITY_JWT_SECRET = $secrets.jwt

Set-Location 'C:\Users\HP 840 G6\Documents\samacommande\backend'
.\mvnw.cmd clean spring-boot:run
