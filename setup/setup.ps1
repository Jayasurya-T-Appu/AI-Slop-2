# Gets everything needed to make videos: voices, sound and pictures. Runs once on each PC.
# Models go into "models", programs into "tools". Nothing is installed in Windows.
# -OldFolder PATH uses the models of the old video maker. -Yes accepts the terms without asking.
param([switch]$Yes, [string]$OldFolder)
. "$PSScriptRoot\common.ps1"
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Set-Location -LiteralPath $Root
$tools = Join-Path $Root 'tools'
New-Item -ItemType Directory -Force $tools | Out-Null

$local = Join-Path $Root 'sound\local.json'
$python = Join-Path $tools 'python\python.exe'
$comfy = Join-Path $tools 'comfyui'
$comfyVersion = '42fcf290e59d10fc02f0ffeda9a2be8232402b88'
# What each model is for, where it goes, and where older folders of ours kept its files
$models = @(
    @{ kind = 'Voice'; name = 'Higgs TTS 3'; folder = 'models\audio\higgs-tts-3-4b'; list = 'voice-files.json'; old = @('models\higgs-tts-3-4b') },
    @{ kind = 'Cover images'; name = 'FLUX.2 klein'; folder = 'models\image\flux-2-klein-4b'; list = 'image-files.json'; old = @('..\Models\Photography', '..\Models\TextEncoders', '..\Models\VAE') }
)
function Get-FileList($Model) { return @((Get-Content -LiteralPath (Join-Path $PSScriptRoot $Model.list) -Raw | ConvertFrom-Json) | ForEach-Object { $_ }) }
function Get-Missing($Model) {
    return @(Get-FileList $Model | Where-Object {
        $path = Join-Path (Join-Path $Root $Model.folder) $_.name
        -not (Test-Path -LiteralPath $path) -or (Get-Item -LiteralPath $path).Length -ne $_.size
    })
}
# The same file under a second name costs no space, and stays when the old folder is deleted
function Copy-Old($Model, $From) {
    foreach ($file in (Get-Missing $Model)) {
        foreach ($place in $Model.old) {
            $source = Join-Path (Join-Path $From $place) $file.name
            if (-not (Test-Path -LiteralPath $source) -or (Get-Item -LiteralPath $source).Length -ne $file.size) { continue }
            $folder = Join-Path $Root $Model.folder
            New-Item -ItemType Directory -Force $folder | Out-Null
            $target = Join-Path $folder $file.name
            if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Force }
            $source = (Resolve-Path -LiteralPath $source).ProviderPath
            try { New-Item -ItemType HardLink -Path $target -Target $source -ErrorAction Stop | Out-Null }
            catch { Write-Host "  Copying $($file.name)..."; Copy-Item -LiteralPath $source -Destination $target }
            break
        }
    }
}
# Python is good when it has the packages of both the voice and the image model
function Test-Python($Path) {
    if (-not (Test-Path -LiteralPath $Path)) { return $false }
    $ErrorActionPreference = 'Continue'
    & $Path -I -c "import sys; assert sys.version_info[:2] == (3, 11); import torch, transformers, av, numpy, torchvision, torchsde, einops, sentencepiece, aiohttp, alembic, blake3, simpleeval, kornia, spandrel, scipy, psutil, requests, pydantic_settings, comfy_aimdo, comfy_kitchen" 2>$null | Out-Null
    return $LASTEXITCODE -eq 0
}

Write-Host 'Checking this PC...'
if (-not [Environment]::Is64BitOperatingSystem) { throw 'This needs 64-bit Windows.' }
if (-not (Get-Command nvidia-smi -ErrorAction SilentlyContinue)) { throw 'No NVIDIA driver found. Install the latest NVIDIA driver first.' }
$gpu = @(& nvidia-smi --query-gpu=name,memory.total --format=csv,noheader,nounits)[0] -split ',\s*'
Write-Host "  Graphics card: $($gpu[0]), $($gpu[1]) MB"
if ([int]$gpu[1] -lt 11500) { throw 'The voice and the images need a graphics card with 12 GB of memory.' }

# The first version of this setup kept the voice in "tools"
$before = Join-Path $tools 'models\higgs-tts-3-4b'
if ((Test-Path -LiteralPath $before) -and -not (Test-Path -LiteralPath (Join-Path $Root $models[0].folder))) {
    New-Item -ItemType Directory -Force (Join-Path $Root 'models\audio') | Out-Null
    Move-Item -LiteralPath $before -Destination (Join-Path $Root $models[0].folder)
}
$ready = Test-Python $python
if (-not $ready -and (Test-Path -LiteralPath $local)) {
    $was = (Get-Content -LiteralPath $local -Raw | ConvertFrom-Json).python
    if (Test-Python $was) { $python = $was; $ready = $true }
}
$missing = @($models | Where-Object { (Get-Missing $_).Count })
if ($missing.Count -or -not $ready) {
    if (-not $OldFolder -and -not $Yes) {
        Write-Host ''
        Write-Host 'Is the OLD video maker (the folder "Roblox-Video-Setup") on this PC?'
        Write-Host 'Then its models are used, and less has to be downloaded.'
        $OldFolder = Read-Host 'Drag that folder into this window and press Enter, or just press Enter if you do not have it'
    }
    $OldFolder = "$OldFolder".Trim().Trim('"')
    if ($OldFolder) {
        if (-not (Test-Path -LiteralPath (Join-Path $OldFolder 'python\python.exe'))) { throw "This is not the old video maker: $OldFolder. Run this again and just press Enter." }
        foreach ($m in $models) { Copy-Old $m $OldFolder }
        if (-not $ready) {
            $oldPython = Join-Path $OldFolder 'python\python.exe'
            if (Test-Python $oldPython) {
                $python = $oldPython; $ready = $true
                Write-Host '  Python of the old folder is used. Do not delete that folder.' -ForegroundColor Green
            }
        }
    }
    $missing = @($models | Where-Object { (Get-Missing $_).Count })
}
$download = 0.2
foreach ($m in $missing) { $download += ((Get-Missing $m) | Measure-Object size -Sum).Sum / 1e9 }
if (-not $ready -and -not (Test-Path -LiteralPath $python)) { $download += 3.2 }
if ($missing.Count -or -not $ready) {
    $need = [math]::Ceiling($download + 9)
    $free = [math]::Round((New-Object IO.DriveInfo ([IO.Path]::GetPathRoot($Root))).AvailableFreeSpace / 1e9)
    if ($free -lt $need) { throw "At least $need GB of free space is needed on this drive. It has $free GB." }
    if (-not $Yes) {
        Write-Host ''
        Write-Host ('This downloads about {0:0.#} GB into this folder:' -f $download)
        foreach ($m in $missing) { Write-Host ('  - {0}: {1}, {2:0.#} GB (huggingface.co)' -f $m.kind, $m.name, (((Get-Missing $m) | Measure-Object size -Sum).Sum / 1e9)) }
        if (-not $ready) { Write-Host '  - Python and its packages (python.org, pypi.org, pytorch.org, github.com)' }
        Write-Host ''
        Write-Host 'Voice licence: free for your own videos, also when they earn money, if every post'
        Write-Host 'says: "This audio was created with Boson AI''s Higgs Audio". Copy a voice only with'
        Write-Host 'permission. Full terms: https://huggingface.co/bosonai/higgs-tts-3-4b/blob/main/LICENSE'
        Write-Host 'Image model: Apache 2.0, free for everything.'
        Write-Host ''
        if ((Read-Host 'Type Y to accept these terms and start') -ne 'Y') { return }
    }
}

Write-Host ''
Write-Host '[1/6] Node.js' -ForegroundColor Cyan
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

Write-Host '[2/6] Video program (npmjs.com)' -ForegroundColor Cyan
& npm.cmd ci --no-audit --no-fund --loglevel=error
if ($LASTEXITCODE -ne 0) { throw 'This step did not finish. Check the internet connection and run setup again.' }

Write-Host '[3/6] Browser that draws the pictures, 130 MB (remotion.dev)' -ForegroundColor Cyan
& node node_modules/@remotion/cli/remotion-cli.js browser ensure
if ($LASTEXITCODE -ne 0) { throw 'This step did not finish. Check the internet connection and run setup again.' }

Write-Host '[4/6] Python, for the voice and the images' -ForegroundColor Cyan
$tmp = Join-Path $tools 'tmp'
New-Item -ItemType Directory -Force $tmp | Out-Null
if ($ready) {
    Write-Host '  Already here'
} else {
    $env:TEMP = $tmp; $env:TMP = $tmp; $env:PIP_NO_CACHE_DIR = '1'; $env:PIP_DISABLE_PIP_VERSION_CHECK = '1'; $env:PIP_CONFIG_FILE = 'nul'
    if (-not (Test-Path -LiteralPath $python)) {
        $zip = Join-Path $tmp 'python.zip'
        Get-VerifiedFile 'https://www.python.org/ftp/python/3.11.9/python-3.11.9-embed-amd64.zip' $zip 11249023 '009d6bf7e3b2ddca3d784fa09f90fe54336d5b60f0e0f305c37f400bf83cfd3b'
        Expand-Archive -LiteralPath $zip -DestinationPath (Join-Path $tools 'python') -Force
        [IO.File]::WriteAllText((Join-Path $tools 'python\python311._pth'), "python311.zip`r`n.`r`nLib\site-packages`r`nimport site`r`n")
    }
    $wheel = Join-Path $tmp 'pip-26.3.1-py3-none-any.whl'
    Get-VerifiedFile 'https://files.pythonhosted.org/packages/81/58/267b69da183283de67d6f1567dca30b7725f556a5a96451a096e426097e4/pip-26.3.1-py3-none-any.whl' $wheel 1951159 '5a08f47025d7d2502ca1434017098ba9ad26ab253cbfde8065aa4accc0d22afb'
    & $python "$wheel/pip" install --no-warn-script-location --require-hashes -r (Join-Path $PSScriptRoot 'requirements.txt')
    if ($LASTEXITCODE -ne 0) { throw 'The packages did not install. Check the internet connection and run setup again.' }
}

Write-Host '[5/6] Models, into the folder "models"' -ForegroundColor Cyan
foreach ($m in $models) {
    Write-Host "  $($m.kind): $($m.name), $($m.folder)"
    foreach ($file in (Get-Missing $m)) {
        Write-Host "  $($file.name)"
        Get-VerifiedFile $file.url (Join-Path (Join-Path $Root $m.folder) $file.name) $file.size $file.sha256
    }
}
$marker = Join-Path $comfy 'version.txt'
if (-not (Test-Path -LiteralPath $marker) -or (Get-Content -LiteralPath $marker -Raw).Trim() -ne $comfyVersion) {
    Write-Host '  Program for the image model: ComfyUI, 14 MB (github.com)'
    $zip = Join-Path $tmp 'comfyui.zip'
    Invoke-WebRequest -UseBasicParsing "https://codeload.github.com/comfyanonymous/ComfyUI/zip/$comfyVersion" -OutFile $zip
    & $python -I (Join-Path $PSScriptRoot 'unpack_comfy.py') $zip $comfy
    if ($LASTEXITCODE -ne 0) { throw 'The image program did not arrive correctly. Run setup again.' }
    [IO.File]::WriteAllText($marker, $comfyVersion)
}
$text = @{
    python = $python.Replace('\', '/')
    model = (Join-Path $Root $models[0].folder).Replace('\', '/')
    image = (Join-Path $Root $models[1].folder).Replace('\', '/')
    comfy = $comfy.Replace('\', '/')
} | ConvertTo-Json
[IO.File]::WriteAllText($local, $text)

Write-Host '[6/6] Test' -ForegroundColor Cyan
& $python -I -c "import torch, transformers, av, numpy; assert torch.cuda.is_available(), 'no graphics card'; print('  Voice tools work on', torch.cuda.get_device_name(0))"
if ($LASTEXITCODE -ne 0) { throw 'The voice tools do not work. Update the NVIDIA driver, run setup again, or send a picture of this window.' }
& $python -I -X utf8 scripts/story.py sound --sounds | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'The sound part does not start. Send a picture of this window.' }
Write-Host '  Sounds and music work'
& $python -I -X utf8 scripts/cover_art.py --test
if ($LASTEXITCODE -ne 0) { throw 'The image program does not start. Send a picture of this window.' }
$left = Join-Path $tools 'tmp'
if (Test-Path -LiteralPath $left) { Remove-Item -LiteralPath $left -Recurse -Force }
Write-Host ''
Write-Host 'READY. Now open the folder "stories", then a story, and double-click "MAKE VIDEO".' -ForegroundColor Green
