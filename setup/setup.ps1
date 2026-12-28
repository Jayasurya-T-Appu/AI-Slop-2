# Gets everything needed to make videos: voices, sound and pictures. Runs once on each PC.
# Everything goes into this folder, mostly into "tools". Nothing is installed in Windows.
# -OldFolder PATH uses the voice of the old video maker. -Yes accepts the voice terms without asking.
param([switch]$Yes, [string]$OldFolder)
. "$PSScriptRoot\common.ps1"
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Set-Location -LiteralPath $Root
$tools = Join-Path $Root 'tools'
New-Item -ItemType Directory -Force $tools | Out-Null

function Get-GoodVoice($PythonPath, $ModelPath) {
    if (-not (Test-Path -LiteralPath $PythonPath) -or -not (Test-Path -LiteralPath (Join-Path $ModelPath 'model.safetensors'))) { return $false }
    # The whole model, not a download that stopped halfway
    return (Get-Item -LiteralPath (Join-Path $ModelPath 'model.safetensors')).Length -eq 9309834930
}
function Save-Voice($PythonPath, $ModelPath) {
    $text = @{ python = $PythonPath.Replace('\', '/'); model = $ModelPath.Replace('\', '/') } | ConvertTo-Json
    [IO.File]::WriteAllText((Join-Path $Root 'sound\local.json'), $text)
}

Write-Host 'Checking this PC...'
if (-not [Environment]::Is64BitOperatingSystem) { throw 'This needs 64-bit Windows.' }
if (-not (Get-Command nvidia-smi -ErrorAction SilentlyContinue)) { throw 'No NVIDIA driver found. Install the latest NVIDIA driver first.' }
$gpu = @(& nvidia-smi --query-gpu=name,memory.total --format=csv,noheader,nounits)[0] -split ',\s*'
Write-Host "  Graphics card: $($gpu[0]), $($gpu[1]) MB"
if ([int]$gpu[1] -lt 11500) { throw 'The voice needs a graphics card with 12 GB of memory.' }

# The voice: already set up, taken from the old video maker, or downloaded
$python = Join-Path $tools 'python\python.exe'
$model = Join-Path $tools 'models\higgs-tts-3-4b'
$ready = $false
$local = Join-Path $Root 'sound\local.json'
if (Test-Path -LiteralPath $local) {
    $was = Get-Content -LiteralPath $local -Raw | ConvertFrom-Json
    $ready = Get-GoodVoice $was.python $was.model
}
if (-not $ready) {
    if (-not $OldFolder -and -not $Yes) {
        Write-Host ''
        Write-Host 'Is the OLD video maker (the folder "Roblox-Video-Setup") on this PC?'
        Write-Host 'Then its voice can be used, and 13 GB does not have to be downloaded again.'
        $OldFolder = Read-Host 'Drag that folder into this window and press Enter, or just press Enter to download'
    }
    $OldFolder = "$OldFolder".Trim().Trim('"')
    if ($OldFolder) {
        $oldPython = Join-Path $OldFolder 'python\python.exe'
        $oldModel = Join-Path $OldFolder 'models\higgs-tts-3-4b'
        if (-not (Get-GoodVoice $oldPython $oldModel)) { throw "The voice was not found in $OldFolder. Run this again and just press Enter to download it." }
        Save-Voice $oldPython $oldModel
        $ready = $true
        Write-Host '  The voice of the old folder is used. Do not delete that folder.' -ForegroundColor Green
    }
}
if (-not $ready) {
    $need = 25
    if (Test-Path -LiteralPath $model) { $need -= [math]::Floor((Get-ChildItem -LiteralPath $model -File | Measure-Object Length -Sum).Sum / 1e9) }
    $free = [math]::Round((New-Object IO.DriveInfo ([IO.Path]::GetPathRoot($Root))).AvailableFreeSpace / 1e9)
    if ($free -lt $need) { throw "At least $need GB of free space is needed on this drive. It has $free GB." }
    if (-not $Yes) {
        Write-Host ''
        Write-Host 'This downloads about 13 GB into this folder:'
        Write-Host '  - Python and its packages   3.6 GB  (python.org, pypi.org, pytorch.org)'
        Write-Host '  - Voice, Higgs TTS 3        9.3 GB  (Boson AI, huggingface.co)'
        Write-Host ''
        Write-Host 'Voice licence: free for your own videos, also when they earn money, if every post'
        Write-Host 'says: "This audio was created with Boson AI''s Higgs Audio". Copy a voice only with'
        Write-Host 'permission. Full terms: https://huggingface.co/bosonai/higgs-tts-3-4b/blob/main/LICENSE'
        Write-Host ''
        if ((Read-Host 'Type Y to accept these terms and start') -ne 'Y') { return }
    }
}

Write-Host ''
Write-Host '[1/5] Node.js' -ForegroundColor Cyan
$version = 'v22.24.0'
$own = Join-Path $tools 'node'
$good = $false
if (Get-Command node -ErrorAction SilentlyContinue) { $good = [int]((& node -v).TrimStart('v').Split('.')[0]) -ge 20 }
if ($good -and -not (Test-Path -LiteralPath "$own\node.exe")) {
    Write-Host "  Already on this PC: $(& node -v)"
} elseif (-not (Test-Path -LiteralPath "$own\node.exe")) {
    $zip = Join-Path $tools 'node.zip'
    Write-Host '  Downloading (about 35 MB, nodejs.org)...'
    Invoke-WebRequest -UseBasicParsing "https://nodejs.org/dist/$version/node-$version-win-x64.zip" -OutFile $zip
    if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne '4263b6f719b291ceec663d4416100e745429f3981e76eb97d362409e635e3366') { Remove-Item -LiteralPath $zip; throw 'The download is damaged. Run this again.' }
    Expand-Archive -LiteralPath $zip -DestinationPath $tools -Force
    Rename-Item -LiteralPath (Join-Path $tools "node-$version-win-x64") 'node'
    Remove-Item -LiteralPath $zip
}
if (Test-Path -LiteralPath "$own\node.exe") { $env:PATH = "$own;$env:PATH" }

Write-Host '[2/5] Video program (npmjs.com)' -ForegroundColor Cyan
& npm.cmd ci --no-audit --no-fund --loglevel=error
if ($LASTEXITCODE -ne 0) { throw 'This step did not finish. Check the internet connection and run setup again.' }

Write-Host '[3/5] Browser that draws the pictures, 130 MB (remotion.dev)' -ForegroundColor Cyan
& node node_modules/@remotion/cli/remotion-cli.js browser ensure
if ($LASTEXITCODE -ne 0) { throw 'This step did not finish. Check the internet connection and run setup again.' }

if ($ready) {
    Write-Host '[4/5] Voice: already here' -ForegroundColor Cyan
} else {
    Write-Host '[4/5] Python and its packages (3.6 GB), then the voice (9.3 GB)' -ForegroundColor Cyan
    $tmp = Join-Path $tools 'tmp'
    New-Item -ItemType Directory -Force $tmp | Out-Null
    $env:TEMP = $tmp; $env:TMP = $tmp; $env:PIP_NO_CACHE_DIR = '1'; $env:PIP_DISABLE_PIP_VERSION_CHECK = '1'; $env:PIP_CONFIG_FILE = 'nul'
    if (-not (Test-Path -LiteralPath $python)) {
        $zip = Join-Path $tmp 'python.zip'
        Get-VerifiedFile 'https://www.python.org/ftp/python/3.12.10/python-3.12.10-embed-amd64.zip' $zip 11133606 '4acbed6dd1c744b0376e3b1cf57ce906f9dc9e95e68824584c8099a63025a3c3'
        Expand-Archive -LiteralPath $zip -DestinationPath (Join-Path $tools 'python') -Force
        [IO.File]::WriteAllText((Join-Path $tools 'python\python312._pth'), "python312.zip`r`n.`r`nLib\site-packages`r`nimport site`r`n")
    }
    $wheel = Join-Path $tmp 'pip-26.3.1-py3-none-any.whl'
    Get-VerifiedFile 'https://files.pythonhosted.org/packages/81/58/267b69da183283de67d6f1567dca30b7725f556a5a96451a096e426097e4/pip-26.3.1-py3-none-any.whl' $wheel 1951159 '5a08f47025d7d2502ca1434017098ba9ad26ab253cbfde8065aa4accc0d22afb'
    & $python "$wheel/pip" install --no-warn-script-location --require-hashes -r (Join-Path $PSScriptRoot 'requirements.txt')
    if ($LASTEXITCODE -ne 0) { throw 'The packages did not install. Check the internet connection and run setup again.' }
    foreach ($f in @((Get-Content -LiteralPath "$PSScriptRoot\voice-files.json" -Raw | ConvertFrom-Json) | ForEach-Object { $_ })) {
        Write-Host "  $($f.name)"
        Get-VerifiedFile $f.url (Join-Path $model $f.name) $f.size $f.sha256
    }
    Save-Voice $python $model
}

Write-Host '[5/5] Test' -ForegroundColor Cyan
$voice = Get-Content -LiteralPath $local -Raw | ConvertFrom-Json
& $voice.python -c "import torch, transformers, av, numpy; assert torch.cuda.is_available(), 'no graphics card'; print('  Voice tools work on', torch.cuda.get_device_name(0))"
if ($LASTEXITCODE -ne 0) { throw 'The voice tools do not work. Update the NVIDIA driver, run setup again, or send a picture of this window.' }
& $voice.python scripts/story.py sound --sounds | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'The sound part does not start. Send a picture of this window.' }
Write-Host '  Sounds and music work'
$left = Join-Path $tools 'tmp'
if (Test-Path -LiteralPath $left) { Remove-Item -LiteralPath $left -Recurse -Force }
Write-Host ''
Write-Host 'READY. Now double-click "2 - MAKE VIDEO".' -ForegroundColor Green
