# Installs the VM template from installer.iso with no window, then takes the snapshot clones start from.
param(
    [string]$Root = 'D:\VMs\clinicup',
    [int]$TimeoutMinutes = 60
)
$ErrorActionPreference = 'Stop'

$vmware = 'C:\Program Files\VMware\VMware Workstation'
$vmrun = "$vmware\vmrun.exe"
$directory = "$Root\template"
$vmx = "$directory\template.vmx"

if (Test-Path $directory) { throw "$directory already exists" }
if (-not (Test-Path "$Root\installer.iso")) { throw 'Run build-installer-iso.sh first' }
New-Item -ItemType Directory $directory | Out-Null

# 20 GB, grows on demand
& "$vmware\vmware-vdiskmanager.exe" -c -s 20GB -a lsilogic -t 0 "$directory\template.vmdk"
if ($LASTEXITCODE) { throw 'Could not create the disk' }

# rtc: the guests read the hardware clock as UTC. By default VMware gives them Windows local time.
@"
.encoding = "UTF-8"
config.version = "8"
virtualHW.version = "21"
displayName = "clinicup-template"
guestOS = "ubuntu-64"
firmware = "efi"
numvcpus = "2"
memsize = "2048"
pciBridge0.present = "TRUE"
pciBridge4.present = "TRUE"
pciBridge4.virtualDev = "pcieRootPort"
pciBridge4.functions = "8"
scsi0.present = "TRUE"
scsi0.virtualDev = "pvscsi"
scsi0:0.present = "TRUE"
scsi0:0.fileName = "template.vmdk"
sata0.present = "TRUE"
sata0:0.present = "TRUE"
sata0:0.deviceType = "cdrom-image"
sata0:0.fileName = "$Root\installer.iso"
ethernet0.present = "TRUE"
ethernet0.virtualDev = "vmxnet3"
ethernet0.connectionType = "nat"
ethernet0.addressType = "generated"
floppy0.present = "FALSE"
rtc.diffFromUTC = "0"
msg.autoAnswer = "TRUE"
"@ | Set-Content -Encoding ascii $vmx

& $vmrun -T ws start $vmx nogui
if ($LASTEXITCODE) { throw 'Could not start the template' }

# The installer powers the machine off when it is done
$deadline = (Get-Date).AddMinutes($TimeoutMinutes)
while ((& $vmrun list) -contains $vmx) {
    if ((Get-Date) -gt $deadline) { throw "Still installing after $TimeoutMinutes minutes" }
    Start-Sleep 10
}

(Get-Content $vmx) -replace '^sata0:0.present = .*', 'sata0:0.present = "FALSE"' |
    Set-Content -Encoding ascii $vmx
& $vmrun -T ws snapshot $vmx installed
if ($LASTEXITCODE) { throw 'Could not take the snapshot' }
"Template ready, disk $([math]::Round((Get-ChildItem $directory -Filter *.vmdk | Measure-Object Length -Sum).Sum / 1GB, 1)) GB"
