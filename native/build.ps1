<#
.SYNOPSIS
    编译 Windows x64 桌面启动器，保留同目录的镜牢手册.html。
.DESCRIPTION
    在仓库根目录执行 .\native\build.ps1。默认从 NuGet 下载固定的 WebView2 SDK。
    使用 -SourceDir 可离线读取解压后的同版 NuGet 包，或含三个 DLL 和 licenses
    子目录的发行版文件夹。两种来源均校验文件摘要，运行时需要 WebView2 Runtime。
#>
[CmdletBinding()]
param (
    [string]$SourceDir,
    [string]$OutDir
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
if (-not $OutDir) { $OutDir = Join-Path $PSScriptRoot '..\dist' }
$version = '1.0.3405.78'
$packageUri = "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg"
$packageHash = 'D035807B2AABA871E8C014759626F566E96934E6CE6F0587056EE81D5228C373'
$files = @(
    @{
        Package = 'lib/net462/Microsoft.Web.WebView2.Core.dll'
        Target = 'Microsoft.Web.WebView2.Core.dll'
        Hash = 'D684F9F3D91FE7C8E210FAE55A335533D49822974A59413993A2CE0C10D11A9E'
    }
    @{
        Package = 'lib/net462/Microsoft.Web.WebView2.WinForms.dll'
        Target = 'Microsoft.Web.WebView2.WinForms.dll'
        Hash = 'E743A1F78C24C4FA8E226756088D93219B2A09550952F780954C6178C0DAEB20'
    }
    @{
        Package = 'runtimes/win-x64/native/WebView2Loader.dll'
        Target = 'WebView2Loader.dll'
        Hash = 'AE26D6EF7C8F6B533585EAD76318B6CBF8EFAD708064953A312DD97F4761BA45'
    }
    @{
        Package = 'LICENSE.txt'
        Target = 'licenses\WebView2-LICENSE.txt'
        Hash = '0AF8F1B807512AAE39C2AC1AA4D0CAE65CABECB6FD554B8439A5162A0D6ECA55'
    }
    @{
        Package = 'NOTICE.txt'
        Target = 'licenses\WebView2-NOTICE.txt'
        Hash = '106423785C5B7EBA0A8E61D1837F2132E9C828E20AD530F565D981C1DF60DD90'
    }
)

function Assert-WebView2File([string]$Path, [string]$Expected) {
    if ((Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash -ne $Expected) {
        throw "WebView2 $version 文件校验失败，请检查 $([IO.Path]::GetFileName($Path)) 的来源和版本。"
    }
}

if (-not [Environment]::Is64BitOperatingSystem -or -not $env:WINDIR) {
    throw '请在 64 位 Windows 上运行构建脚本。'
}
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$icon = Join-Path $PSScriptRoot '..\assets\guide.ico'
$manifest = Join-Path $PSScriptRoot 'MirrorGuide.manifest'
$source = Join-Path $PSScriptRoot 'MirrorGuide.cs'
foreach ($path in @($compiler, $icon, $manifest, $source)) {
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
        throw "缺少构建文件 $([IO.Path]::GetFileName($path))。请检查 .NET Framework 安装及仓库文件。"
    }
}
if ($SourceDir) {
    $SourceDir = (Resolve-Path -LiteralPath $SourceDir).ProviderPath
}
$OutDir = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutDir)
$stageName = '.webview2-' + [Guid]::NewGuid().ToString('N')
$stage = Join-Path $OutDir $stageName
$exeName = '镜牢手册.exe'

try {
    [void][IO.Directory]::CreateDirectory((Join-Path $stage 'licenses'))
    if ($SourceDir) {
        foreach ($file in $files) {
            $from = Join-Path $SourceDir $file.Target
            if (-not (Test-Path -LiteralPath $from -PathType Leaf)) {
                $from = Join-Path $SourceDir $file.Package
            }
            if (-not (Test-Path -LiteralPath $from -PathType Leaf)) {
                throw "本地 WebView2 源缺少 $($file.Target)。请提供完整发行版或已解压的 NuGet 包。"
            }
            [IO.File]::Copy($from, (Join-Path $stage $file.Target))
        }
    } else {
        Write-Host "正在从 NuGet 下载 Microsoft.Web.WebView2 $version …"
        $package = Join-Path $stage 'Microsoft.Web.WebView2.nupkg'
        $protocol = [Net.ServicePointManager]::SecurityProtocol
        try {
            if ($PSVersionTable.PSVersion.Major -lt 6) {
                [Net.ServicePointManager]::SecurityProtocol = $protocol -bor [Net.SecurityProtocolType]::Tls12
            }
            Invoke-WebRequest -Uri $packageUri -OutFile $package -UseBasicParsing -TimeoutSec 180
        } finally {
            if ($PSVersionTable.PSVersion.Major -lt 6) {
                [Net.ServicePointManager]::SecurityProtocol = $protocol
            }
        }
        Assert-WebView2File $package $packageHash
        Add-Type -AssemblyName System.IO.Compression.FileSystem
        $zip = [IO.Compression.ZipFile]::OpenRead($package)
        try {
            foreach ($file in $files) {
                $entry = $zip.GetEntry($file.Package)
                if ($null -eq $entry) { throw "NuGet 包中缺少 $($file.Package)。" }
                [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, (Join-Path $stage $file.Target))
            }
        } finally {
            $zip.Dispose()
        }
    }
    foreach ($file in $files) {
        Assert-WebView2File (Join-Path $stage $file.Target) $file.Hash
    }

    $cscArgs = @(
        '/nologo', '/target:winexe', '/platform:x64', '/optimize+', '/debug-', '/codepage:65001',
        "/out:$(Join-Path $stage $exeName)", "/win32manifest:$manifest", "/win32icon:$icon",
        '/reference:System.Windows.Forms.dll', '/reference:System.Drawing.dll',
        '/reference:System.Web.Extensions.dll',
        "/reference:$(Join-Path $stage 'Microsoft.Web.WebView2.Core.dll')",
        "/reference:$(Join-Path $stage 'Microsoft.Web.WebView2.WinForms.dll')",
        $source
    )
    & $compiler @cscArgs
    if ($LASTEXITCODE -ne 0) { throw "编译失败，退出码 $LASTEXITCODE。" }

    [void][IO.Directory]::CreateDirectory((Join-Path $OutDir 'licenses'))
    foreach ($name in ($files.Target + @($exeName))) {
        [IO.File]::Copy((Join-Path $stage $name), (Join-Path $OutDir $name), $true)
    }
    Write-Host "已生成 $exeName 和 WebView2 $version 依赖及许可文件。"
} finally {
    # 只清理本次创建的临时目录，保留输出目录中的网页和其他文件。
    if (Test-Path -LiteralPath $stage -PathType Container) {
        $tempPath = (Resolve-Path -LiteralPath $stage).ProviderPath
        $destination = (Resolve-Path -LiteralPath $OutDir).ProviderPath
        if ([IO.Path]::GetDirectoryName($tempPath) -eq $destination.TrimEnd('\') -and
            [IO.Path]::GetFileName($tempPath) -eq $stageName) {
            Remove-Item -LiteralPath $tempPath -Recurse -Force
        }
    }
}
