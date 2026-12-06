# antigravity-plugins one-command suite installer for Windows PowerShell
# Local usage:
#   .\install.ps1
#   .\install.ps1 --preset core-dev
#   .\install.ps1 --local
#   .\install.ps1 doctor
# Remote usage:
#   irm https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/install.ps1 | iex
#   & ([scriptblock]::Create((irm https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/install.ps1))) --preset core-dev

$__agySuiteScriptPath = ""
if ($null -ne $MyInvocation.MyCommand -and $null -ne $MyInvocation.MyCommand.PSObject.Properties["Path"]) {
  $__agySuiteScriptPath = [string]$MyInvocation.MyCommand.Path
}
$__agySuiteScriptRoot = if ($null -ne $PSScriptRoot) { [string]$PSScriptRoot } else { "" }
$__agySuiteIsFile = -not [string]::IsNullOrEmpty($__agySuiteScriptPath)
$__agySuiteAcceptArgs = $__agySuiteIsFile -or ($MyInvocation.InvocationName -eq "&")
$__agySuiteArgList = New-Object 'System.Collections.Generic.List[string]'
if ($__agySuiteAcceptArgs -and $null -ne $args) {
  foreach ($__agySuiteItem in $args) {
    if ($null -ne $__agySuiteItem) {
      $__agySuiteArgList.Add([string]$__agySuiteItem)
    }
  }
}
[string[]]$__agySuiteRawArgs = $__agySuiteArgList.ToArray()
$__agySuiteState = @{ ExitCode = 0 }

& {
  param(
    [string[]]$InputArgs = @(),
    [string]$ScriptRoot = "",
    [bool]$IsFile = $false,
    [hashtable]$State
  )

  $ErrorActionPreference = "Stop"
  $defaultRepo = "https://github.com/antigravity-plugins/antigravity-plugins.git"

  if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error "Node.js >= 20 is required. Install Node.js first: https://nodejs.org/" -ErrorAction Continue
    $State.ExitCode = 1
    return
  }

  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    $nodeMajorRaw = (& node -p "process.versions.node.split('.')[0]" | Out-String).Trim()
    $nodeCheckExit = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $prevEap
  }
  $nodeMajor = 0
  if ($nodeCheckExit -ne 0 -or -not [int]::TryParse($nodeMajorRaw, [ref]$nodeMajor) -or $nodeMajor -lt 20) {
    $nodeVer = (& node -v 2>$null | Out-String).Trim()
    Write-Error "Node.js >= 20 is required (found $nodeVer)." -ErrorAction Continue
    $State.ExitCode = 1
    return
  }

  $subcommands = @("install", "self-install", "update", "uninstall", "doctor", "list", "presets", "help", "-h", "--help")
  $hasSubcmd = ($InputArgs.Length -gt 0) -and ($subcommands -contains $InputArgs[0])

  $forwardList = New-Object 'System.Collections.Generic.List[string]'
  if (-not $hasSubcmd) {
    $forwardList.Add("install")
  }
  foreach ($a in $InputArgs) {
    $forwardList.Add([string]$a)
  }
  [string[]]$forwardArgs = $forwardList.ToArray()

  function Invoke-SuiteCli {
    param(
      [string]$CliPath,
      [string[]]$ForwardArgs,
      [hashtable]$RunState
    )
    $argList = New-Object 'System.Collections.Generic.List[string]'
    $argList.Add($CliPath)
    foreach ($fa in $ForwardArgs) {
      $argList.Add([string]$fa)
    }
    [string[]]$nodeArgs = $argList.ToArray()

    $savedEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
      & node @nodeArgs
      $RunState.ExitCode = $LASTEXITCODE
    } finally {
      $ErrorActionPreference = $savedEap
    }
  }

  function Test-LocalSuiteRepo {
    param([string]$Candidate)
    if ([string]::IsNullOrWhiteSpace($Candidate)) { return $false }
    $manifestPath = Join-Path $Candidate "plugin.json"
    $cliPath = Join-Path (Join-Path $Candidate "scripts") "suite.mjs"
    if (-not (Test-Path -LiteralPath $manifestPath -PathType Leaf) -or -not (Test-Path -LiteralPath $cliPath -PathType Leaf)) {
      return $false
    }
    try {
      $rawManifest = Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 -ErrorAction Stop
      if ([string]::IsNullOrWhiteSpace($rawManifest)) { return $false }
      $trimmedManifest = $rawManifest.TrimStart([char]0xFEFF).TrimStart()
      if (-not $trimmedManifest.StartsWith("{")) { return $false }
      $manifest = ConvertFrom-Json -InputObject $trimmedManifest -ErrorAction Stop
      if (-not ($manifest -is [pscustomobject])) { return $false }
      foreach ($prop in $manifest.PSObject.Properties) {
        if (($prop.Name -ceq "name") -and ($prop.Value -is [string]) -and ($prop.Value -ceq "antigravity-plugins")) {
          return $true
        }
      }
      return $false
    } catch {
      return $false
    }
  }

  if ($IsFile -and -not [string]::IsNullOrWhiteSpace($ScriptRoot) -and (Test-LocalSuiteRepo -Candidate $ScriptRoot)) {
    $localCli = Join-Path (Join-Path $ScriptRoot "scripts") "suite.mjs"
    Invoke-SuiteCli -CliPath $localCli -ForwardArgs $forwardArgs -RunState $State
    return
  }

  $isWin = ($PSVersionTable.PSVersion.Major -lt 6) -or $IsWindows
  $userHome = if ($isWin) {
    if (-not [string]::IsNullOrWhiteSpace($env:USERPROFILE)) {
      $env:USERPROFILE
    } elseif ((-not [string]::IsNullOrWhiteSpace($env:HOMEDRIVE)) -and (-not [string]::IsNullOrWhiteSpace($env:HOMEPATH))) {
      ($env:HOMEDRIVE + $env:HOMEPATH).Trim()
    } elseif (-not [string]::IsNullOrWhiteSpace($env:HOME)) {
      $env:HOME
    } else {
      [Environment]::GetFolderPath('UserProfile')
    }
  } else {
    if (-not [string]::IsNullOrWhiteSpace($env:HOME)) {
      $env:HOME
    } elseif (-not [string]::IsNullOrWhiteSpace($HOME)) {
      $HOME
    } elseif (-not [string]::IsNullOrWhiteSpace($env:USERPROFILE)) {
      $env:USERPROFILE
    } else {
      [Environment]::GetFolderPath('UserProfile')
    }
  }

  $defaultTarget = if (-not [string]::IsNullOrWhiteSpace($userHome)) {
    Join-Path $userHome (Join-Path ".gemini" (Join-Path "config" (Join-Path "plugins" "antigravity-plugins")))
  } else { "" }
  $installedCli = if (-not [string]::IsNullOrEmpty($defaultTarget)) {
    Join-Path (Join-Path $defaultTarget "scripts") "suite.mjs"
  } else { "" }

  if ($hasSubcmd -and ($InputArgs[0] -ne "install") -and (-not [string]::IsNullOrEmpty($installedCli)) -and (Test-Path -LiteralPath $installedCli -PathType Leaf)) {
    Invoke-SuiteCli -CliPath $installedCli -ForwardArgs $forwardArgs -RunState $State
    return
  }

  $repoUrl = if (-not [string]::IsNullOrWhiteSpace($env:AGY_SUITE_REPO)) { $env:AGY_SUITE_REPO.Trim() } else { $defaultRepo }
  if ($repoUrl.StartsWith("-")) {
    Write-Error "Invalid AGY_SUITE_REPO value: repository URL must not start with '-'." -ErrorAction Continue
    $State.ExitCode = 1
    return
  }

  if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Error "git is required for remote installation." -ErrorAction Continue
    $State.ExitCode = 1
    return
  }

  $tmpClone = Join-Path ([System.IO.Path]::GetTempPath()) ("antigravity-plugins-install-" + [System.Guid]::NewGuid().ToString("N"))
  try {
    Write-Host "Cloning antigravity-plugins suite portal from $repoUrl..."
    $savedEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
      & git clone --depth 1 --branch main -- $repoUrl $tmpClone
      $gitExit = $LASTEXITCODE
    } finally {
      $ErrorActionPreference = $savedEap
    }
    if ($gitExit -ne 0) {
      Write-Error "git clone failed with exit code $gitExit." -ErrorAction Continue
      $State.ExitCode = $gitExit
      return
    }

    $clonedCli = Join-Path (Join-Path $tmpClone "scripts") "suite.mjs"
    Invoke-SuiteCli -CliPath $clonedCli -ForwardArgs $forwardArgs -RunState $State
  } finally {
    if (Test-Path -LiteralPath $tmpClone) {
      Remove-Item -LiteralPath $tmpClone -Recurse -Force -ErrorAction SilentlyContinue
    }
  }
} -InputArgs $__agySuiteRawArgs -ScriptRoot $__agySuiteScriptRoot -IsFile $__agySuiteIsFile -State $__agySuiteState

$__agySuiteFinalExit = $__agySuiteState.ExitCode
$__agySuiteWasFile = $__agySuiteIsFile
Remove-Variable -Name __agySuiteScriptPath, __agySuiteScriptRoot, __agySuiteIsFile, __agySuiteAcceptArgs, __agySuiteArgList, __agySuiteItem, __agySuiteRawArgs, __agySuiteState -ErrorAction SilentlyContinue
if ($__agySuiteWasFile) {
  Remove-Variable -Name __agySuiteWasFile -ErrorAction SilentlyContinue
  exit $__agySuiteFinalExit
}
Remove-Variable -Name __agySuiteFinalExit, __agySuiteWasFile -ErrorAction SilentlyContinue
