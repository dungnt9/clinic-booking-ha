# Clones the template into the lab VMs and starts them with no window, then waits until each one
# answers SSH. Existing VMs are left as they are.
# Example, first machine only: create-vms.ps1 -Name lb1
param(
    [string[]]$Name,
    [string]$Root = 'D:\VMs\clinicup'
)
$ErrorActionPreference = 'Stop'

$vmrun = 'C:\Program Files\VMware\VMware Workstation\vmrun.exe'

# Addresses match inventories/lab/hosts.yml
$machines = @(
    @{ Name = 'lb1'; Address = '192.168.77.11'; Memory = 1024 }
    @{ Name = 'lb2'; Address = '192.168.77.12'; Memory = 1536 }
    @{ Name = 'app1'; Address = '192.168.77.21'; Memory = 1024 }
    @{ Name = 'app2'; Address = '192.168.77.22'; Memory = 1024 }
    @{ Name = 'db1'; Address = '192.168.77.31'; Memory = 1024 }
    @{ Name = 'db2'; Address = '192.168.77.32'; Memory = 1024 }
)
if ($Name) { $machines = $machines | Where-Object { $Name -contains $_.Name } }

function ConvertTo-GuestInfo($Text) {
    [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes(($Text -replace "`r", '')))
}

$publicKey = wsl.exe -d Ubuntu-24.04 -- sh -c 'cat ~/.ssh/clinicup.pub'
if ($publicKey -notlike 'ssh-ed25519 *') { throw 'Create the key ~/.ssh/clinicup in WSL first' }

$userdata = @"
#cloud-config
ssh_pwauth: false
users:
  - name: ops
    groups: [adm, sudo]
    shell: /bin/bash
    lock_passwd: true
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    ssh_authorized_keys:
      - "$publicKey"
"@

# An open port is not enough: Ubuntu opens it before the first boot has made the host keys
function Test-Ssh($Address) {
    $client = New-Object Net.Sockets.TcpClient
    try {
        if (-not $client.ConnectAsync($Address, 22).Wait(2000)) { return $false }
        $stream = $client.GetStream()
        $stream.ReadTimeout = 3000
        return (New-Object IO.StreamReader $stream).ReadLine() -like 'SSH-*'
    } catch { return $false } finally { $client.Dispose() }
}

foreach ($machine in $machines) {
    $vm = $machine.Name
    $vmx = "$Root\$vm\$vm.vmx"

    if (-not (Test-Path $vmx)) {
        & $vmrun -T ws clone "$Root\template\template.vmx" $vmx linked -snapshot=installed "-cloneName=clinicup-$vm"
        if ($LASTEXITCODE) { throw "Could not clone $vm" }

        # cloud-init reads this through VMware Tools on the first boot
        $metadata = @"
instance-id: clinicup-$vm
local-hostname: $vm
network:
  version: 2
  ethernets:
    lan:
      match:
        name: en*
      dhcp4: false
      addresses: [$($machine.Address)/24]
      routes:
        - to: default
          via: 192.168.77.2
      nameservers:
        addresses: [192.168.77.2]
"@

        $settings = (Get-Content $vmx) -notmatch '^(memsize|guestinfo\.)'
        $settings += "memsize = `"$($machine.Memory)`""
        $settings += "guestinfo.metadata = `"$(ConvertTo-GuestInfo $metadata)`""
        $settings += 'guestinfo.metadata.encoding = "base64"'
        $settings += "guestinfo.userdata = `"$(ConvertTo-GuestInfo $userdata)`""
        $settings += 'guestinfo.userdata.encoding = "base64"'
        $settings | Set-Content -Encoding ascii $vmx
    }

    if ((& $vmrun list) -notcontains $vmx) {
        & $vmrun -T ws start $vmx nogui
        if ($LASTEXITCODE) { throw "Could not start $vm" }
    }
}

foreach ($machine in $machines) {
    $deadline = (Get-Date).AddMinutes(10)
    while (-not (Test-Ssh $machine.Address)) {
        if ((Get-Date) -gt $deadline) { throw "$($machine.Name) does not answer SSH after 10 minutes" }
        Start-Sleep 2
    }
    "$($machine.Name) $($machine.Address) ready"
}
