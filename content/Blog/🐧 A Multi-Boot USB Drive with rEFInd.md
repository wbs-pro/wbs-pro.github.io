---
publish: true
permalink: blog/refind-multiboot-usb
title: 🐧 A Multi-Boot USB Drive with rEFInd
description: "Three Linux systems installed on one small USB drive, plus my laptop's Windows, behind a clean, themed rEFInd boot screen: how the drive is laid out, how each system is started, and how I hid everything else."
created: 2026-12-13
modified: 2026-12-23T02:12:48.090Z
published: 2026-12-23T02:12:48.090Z
tags:
  - tools
  - linux
  - boot
  - refind
draft: false
---

### The idea

I wanted to carry several full Linux installations, not live systems that forget everything, on a drive small enough to stay plugged into my laptop. The drive is a **Samsung FIT**, 256 GB, barely bigger than the USB port. On it: **EndeavourOS**, **NixOS** and **Parrot OS**, each installed for real, and a boot screen that lets me pick one of them or my laptop's own Windows.

### What it looks like

This is a real screenshot of the boot screen (rEFInd takes one when you press F10):

![[Blog/Media/rEFInd/refind-menu.webp|rEFInd on the Samsung FIT: Windows, EndeavourOS, NixOS and Parrot]]

Four large icons: Windows 11 (on the laptop's internal drive), then EndeavourOS, NixOS and Parrot, each with a small USB badge because they live on the stick. Under them, a row of tools, such as information, shutdown, restart and firmware settings. Nothing else: no duplicate entries, no kernel file names.

### How the drive is laid out

| # | Partition | File system | Size |
|---|---|---|---|
| 1 | EFI system partition | FAT32 | 512 MB |
| 2 | Linux system | Btrfs | 64 GB |
| 3 | Linux system | Btrfs | 64 GB |
| 4 | Linux system | Btrfs | 64 GB |

One small **EFI system partition** (ESP) holds every boot loader; each system gets its own 64 GB partition formatted in **Btrfs**, with its root in a subvolume called `@`. About 46 GB are still free for a fourth system.

### How it works

When a PC starts in UEFI mode, its firmware reads the ESP and runs a boot loader from it. Mine runs **rEFInd**, a boot manager that scans the drives, shows what it finds as icons, and starts the one I pick.

I didn't let rEFInd start the Linux kernels directly. Each system keeps **its own boot loader**, and rEFInd simply starts it:

- **EndeavourOS** and **Parrot** use GRUB (`EFI/endeavouros/grubx64.efi`, `EFI/Parrot/grubx64.efi`),
- **NixOS** uses systemd-boot (`EFI/systemd/systemd-bootx64.efi`), which lists its generations, so I can go back to an earlier configuration if an update breaks something.

This is called **chain-loading**. Its advantage: when a system updates its kernel, it updates its own boot loader as usual, and I never have to touch rEFInd's configuration.

### The configuration

All of it is in `EFI/refind/refind.conf`. Each system gets a `menuentry` that says which partition to look at, which file to start, and which icon to show:

```conf
timeout 20
use_nvram false
include themes/refind-theme-regular/theme.conf

menuentry "NixOS" {
    icon     /EFI/refind/themes/refind-theme-regular/icons/512-192/os_nixos.png
    volume   "<partition GUID>"
    loader   /EFI/systemd/systemd-bootx64.efi
    options  "root=PARTUUID=<partition GUID> rootflags=subvol=@ rw rootfstype=btrfs"
    submenuentry "Boot using fallback initramfs" {
        initrd /boot/initramfs-linux-fallback.img
    }
    submenuentry "Boot to terminal" {
        add_options "systemd.unit=multi-user.target"
    }
}
```

EndeavourOS and Parrot have the same structure with their own GRUB. The two sub-entries are a safety net: pressing F2 or Insert on an icon offers to start with the fallback initramfs, or without a desktop (straight to a terminal), which is how you repair a system whose graphics no longer start.

A few other lines matter:

- **`timeout 20`**: twenty seconds to choose before the default starts.
- **`use_nvram false`**: rEFInd keeps its own state (last system started, hidden entries) in files on the drive, in `EFI/refind/vars/`, rather than in the computer's firmware memory. The drive is meant to move between computers, so its state should travel with it.
- **A Btrfs driver** (`drivers_x64/btrfs_x64.efi`): UEFI firmware only reads FAT, so this driver lets rEFInd look inside the Btrfs partitions.

### The theme

The look comes from **refind-theme-regular**, a minimal theme: flat icons on a plain background. It is set up by one `include` line and its own `theme.conf`, where I chose the **dark** version and the **largest icons** (512 pixels for systems, 192 for tools), so the screen stays readable on a high-resolution laptop display:

```conf
icons_dir       themes/refind-theme-regular/icons/512-192
big_icon_size   512
small_icon_size 192
banner          themes/refind-theme-regular/icons/512-192/bg_dark.png
selection_big   themes/refind-theme-regular/icons/512-192/selection_dark-big.png
selection_small themes/refind-theme-regular/icons/512-192/selection_dark-small.png
font            themes/refind-theme-regular/fonts/source-code-pro-extralight-14.png
```

### Hiding everything else

By default, rEFInd shows everything it can start: each kernel file, each boot loader, the fallback copies, a second Windows entry, and so on. On this drive, that would be more than a dozen icons. rEFInd lets you hide an entry by selecting it and pressing **Delete** (or **-**); with `use_nvram false`, the list of hidden entries is saved in `EFI/refind/vars/HiddenTags` on the drive. I hid every automatic entry except Windows, which left exactly the four systems I use, each started through my own `menuentry`.

### Keeping it safe

A boot loader is the one part you can't fix from inside the system it starts. So:

- I kept a **copy of the working setup** on the drive itself (`EFI/refind-backup/`, with its configuration and icons), to go back to after a bad change.
- I keep an **image of the whole EFI partition** on another disk, with SHA-256 checksums, so I can restore it exactly as it was, byte for byte.

### What I learned

- **Let each system own its boot.** Chain-loading each distribution's own boot loader means updates never break the menu.
- **Store state on the drive.** `use_nvram false` keeps a portable drive portable.
- **Hide instead of deleting.** Hidden entries can come back from rEFInd's menu; deleted files can't.
- **Back up the ESP before every change.** It is half a gigabyte, takes seconds to copy, and it is the difference between a five-minute fix and a reinstall.

### Tools I used

- **[rEFInd](https://www.rodsbooks.com/refind/)**: the boot manager.
- **refind-theme-regular**: the theme, in its dark version with the largest icons.
- **[EndeavourOS](https://endeavouros.com)**, **[NixOS](https://nixos.org)** and **[Parrot OS](https://parrotsec.org)**: the three systems, on Btrfs.
