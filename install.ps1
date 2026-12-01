<#
.SYNOPSIS
  Instalador de LegacyForge para Claude Code, GitHub Copilot y Codex (Windows PowerShell 5.1+ o PowerShell 7).

.DESCRIPTION
  Descarga el repositorio y ejecuta scripts/instalar.mjs. Requiere Node.js 18+
  instalado; no hace falta que sea el del PATH: usa el mas alto.

  Uso rapido (sin clonar):
    irm https://raw.githubusercontent.com/thejoemr/legacy-forge/main/install.ps1 | iex
    & ([scriptblock]::Create((irm https://raw.githubusercontent.com/thejoemr/legacy-forge/main/install.ps1))) -Harness claude
    & ([scriptblock]::Create((irm https://raw.githubusercontent.com/thejoemr/legacy-forge/main/install.ps1))) -Scope project -Project C:\src\facturacion

  Desde un clon:
    .\install.ps1 -Harness copilot,codex -Scope project -Project C:\src\facturacion

.PARAMETER Harness
  claude, copilot, codex o all. Sin este parametro se detectan los asistentes instalados.
.PARAMETER Scope
  user (todos tus proyectos, por defecto) o project.
.PARAMETER Project
  Carpeta del proyecto para -Scope project y para los hooks de Copilot. Por defecto, la actual.
.PARAMETER NoHooks
  No instala los hooks (no recomendado).
.PARAMETER NoAgents
  No instala los agentes.
.PARAMETER Node
  Ruta del node.exe con el que corren los hooks. Sin este parametro se usa
  el mas alto instalado (18 o superior), aunque no sea el del PATH.
.PARAMETER Ref
  Rama o etiqueta a descargar (por defecto: main).
.PARAMETER Source
  Instala desde una copia local del repositorio.
.PARAMETER Uninstall
  Quita LegacyForge (1.0 y 0.4) sin tocar nada mas.
.PARAMETER Update
  Actualiza lo que ya esta instalado (a nivel de usuario y en -Project), con
  las mismas opciones con que se instalo. Con -DryRun solo muestra el plan.
.PARAMETER ConservarEditados
  Con -Update: no reemplaza ni borra los archivos de LegacyForge que cambiaste.
.PARAMETER Forzar
  Con -Update: permite instalar una version anterior.
.PARAMETER Limpiar
  Reinstala de cero: quita lo que dejo cualquier version (0.1 en adelante),
  con respaldo, e instala limpio. No toca la memoria ni AGENTS.md.
.PARAMETER DryRun
  Muestra lo que haria, sin cambiar nada.
#>
[CmdletBinding()]
param(
  [string[]]$Harness = @(),
  [ValidateSet('user', 'project')][string]$Scope = 'user',
  [string]$Project = (Get-Location).Path,
  [switch]$NoHooks,
  [switch]$Hooks,   # compatibilidad con 0.4: los hooks ya se instalan por defecto
  [switch]$NoAgents,
  [string]$Node = '',
  [string]$Ref = $(if ($env:LF_REF) { $env:LF_REF } else { 'main' }),
  [string]$Source = '',
  [switch]$Uninstall,
  [switch]$Update,
  [switch]$ConservarEditados,
  [switch]$Forzar,
  [switch]$Limpiar,
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$Repo = 'thejoemr/legacy-forge'
$Tmp = $null

try {
  # Busca el Node mas alto instalado (18 o superior) para correr el
  # instalador, aunque el "node" del PATH sea otro (nvm-windows, fnm o
  # volta pueden activar la version vieja que fija el proyecto). El
  # instalador hace despues su propia busqueda para los hooks.
  $cands = @()
  $cands += Get-Command node -All -CommandType Application -ErrorAction SilentlyContinue | ForEach-Object { $_.Source }
  $globs = @()
  if ($env:NVM_HOME) { $globs += Join-Path $env:NVM_HOME 'v*\node.exe' }
  if ($env:APPDATA) {
    $globs += Join-Path $env:APPDATA 'nvm\v*\node.exe'
    $globs += Join-Path $env:APPDATA 'fnm\node-versions\*\installation\node.exe'
  }
  if ($env:FNM_DIR) { $globs += Join-Path $env:FNM_DIR 'node-versions\*\installation\node.exe' }
  if ($env:LOCALAPPDATA) { $globs += Join-Path $env:LOCALAPPDATA 'Volta\tools\image\node\*\node.exe' }
  if ($env:ProgramFiles) { $globs += Join-Path $env:ProgramFiles 'nodejs\node.exe' }
  if (${env:ProgramFiles(x86)}) { $globs += Join-Path ${env:ProgramFiles(x86)} 'nodejs\node.exe' }
  $scoop = if ($env:SCOOP) { $env:SCOOP } else { Join-Path $HOME 'scoop' }
  $globs += Join-Path $scoop 'apps\nodejs*\current\node.exe'
  foreach ($g in $globs) { $cands += Get-ChildItem -Path $g -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName } }

  $nodeExe = $null
  $best = [version]'0.0.0'
  $seen = @{}
  foreach ($c in $cands) {
    if (-not $c -or $seen.ContainsKey($c.ToLower())) { continue }
    $seen[$c.ToLower()] = $true
    if ($c -match '\\shims\\|\\Volta\\bin\\') { continue }
    # node --version devuelve "v22.11.0". Se lee asi, sin pasarle codigo a node:
    # Windows PowerShell 5.1 quita las comillas internas de los argumentos.
    try { $v = (& $c --version 2>$null | Select-Object -First 1) } catch { continue }
    if (-not $v -or $v -notmatch '^v(\d+)\.(\d+)\.(\d+)') { continue }
    $ver = [version]"$($Matches[1]).$($Matches[2]).$($Matches[3])"
    if ($ver.Major -ge 18 -and $ver -gt $best) { $best = $ver; $nodeExe = $c }
  }
  if (-not $nodeExe) { throw 'error: LegacyForge necesita Node.js 18 o superior y no encontre ninguno (https://nodejs.org)' }
  Write-Host "Usando Node v$best ($nodeExe)"

  if (-not $Source -and $PSCommandPath) {
    $here = Split-Path -Parent $PSCommandPath
    if (Test-Path (Join-Path $here 'scripts/instalar.mjs')) { $Source = $here }
  }

  if (-not $Source) {
    $Tmp = Join-Path ([IO.Path]::GetTempPath()) ("legacyforge-" + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $Tmp | Out-Null
    $zip = Join-Path $Tmp 'repo.zip'
    Write-Host "Descargando $Repo ($Ref)..."
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -UseBasicParsing -Uri "https://codeload.github.com/$Repo/zip/$Ref" -OutFile $zip
    Expand-Archive -Path $zip -DestinationPath $Tmp -Force
    $Source = (Get-ChildItem -Path $Tmp -Directory | Select-Object -First 1).FullName
  }

  $installer = Join-Path $Source 'scripts/instalar.mjs'
  if (-not (Test-Path $installer)) { throw "error: no encuentro scripts/instalar.mjs en $Source (la referencia $Ref es anterior a 1.0?)" }

  $args2 = @()
  if ($Harness.Count -gt 0) { $args2 += @('--harness', ($Harness -join ',')) }
  $args2 += @('--scope', $Scope, '--project', $Project)
  if ($NoHooks) { $args2 += '--no-hooks' }
  if ($NoAgents) { $args2 += '--no-agents' }
  if ($Node) { $args2 += @('--node', $Node) }
  if ($Uninstall) { $args2 += '--uninstall' }
  if ($Update) { $args2 += '--update' }
  if ($ConservarEditados) { $args2 += '--conservar-editados' }
  if ($Forzar) { $args2 += '--forzar' }
  if ($Limpiar) { $args2 += '--limpiar' }
  if ($DryRun) { $args2 += '--dry-run' }

  & $nodeExe $installer @args2
  if ($LASTEXITCODE -ne 0) { throw "error: el instalador termino con codigo $LASTEXITCODE" }
}
finally {
  if ($Tmp -and (Test-Path $Tmp)) { Remove-Item -Recurse -Force $Tmp }
}
