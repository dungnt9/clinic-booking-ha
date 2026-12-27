# Installs VMware Workstation silently if it is missing, then sets VMnet8 to the lab subnet 192.168.77.0/24.
# Run as administrator. Progress goes to install-vmware.log next to the installer.
param(
    [string]$Installer = "$env:USERPROFILE\Downloads\vmware-installer\VMware-Workstation-Full-26H2-25993741.exe"
)

$log = Join-Path (Split-Path $Installer) 'install-vmware.log'

function Write-Step($Text) {
    "$(Get-Date -Format HH:mm:ss) $Text" | Out-File $log -Append -Encoding utf8
}

# Named vnetlib.exe since 26H2, vnetlib64.exe before
function Find-Vnetlib {
    Get-ChildItem 'C:\Program Files\VMware', 'C:\Program Files (x86)\VMware' `
        -Recurse -Include vnetlib64.exe, vnetlib.exe -ErrorAction SilentlyContinue |
        Select-Object -First 1
}

'' | Out-File $log -Encoding utf8

$vnetlib = Find-Vnetlib
if (-not $vnetlib) {
    $signature = Get-AuthenticodeSignature $Installer
    if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notlike 'CN=Broadcom Inc,*') {
        Write-Step 'STOP: the installer is not signed by Broadcom'
        exit 1
    }

    Write-Step 'Installing'
    $options = '/qn REBOOT=ReallySuppress EULAS_AGREED=1 AUTOSOFTWAREUPDATE=0 DATACOLLECTION=0 DESKTOP_SHORTCUT=0'
    $setup = Start-Process $Installer -ArgumentList "/s /v`"$options`"" -PassThru -Wait -WindowStyle Hidden
    Write-Step "Installer exit code $($setup.ExitCode)"
    $vnetlib = Find-Vnetlib
}
if (-not $vnetlib) {
    # 3010 without VMware on disk: Windows has a restart pending and the installer gave up
    Write-Step 'STOP: VMware is not installed. After exit code 3010, restart Windows and run this again.'
    exit 1
}

$networkSteps = @(
    'stop dhcp'
    'stop nat'
    'set vnet vmnet8 mask 255.255.255.0'
    'set vnet vmnet8 addr 192.168.77.0'
    'add dhcp vmnet8'
    'add nat vmnet8'
    'update dhcp vmnet8'
    'update nat vmnet8'
    'update adapter vmnet8'
    'start dhcp'
    'start nat'
)
foreach ($step in $networkSteps) {
    $run = Start-Process $vnetlib.FullName -ArgumentList "-- $step" -PassThru -Wait -WindowStyle Hidden
    Write-Step "vnetlib $step -> $($run.ExitCode)"
}

Write-Step "HypervisorPlatform: $((Get-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform).State)"
Write-Step 'DONE'
