---
publish: true
permalink: blog/ventoy-usb-toolbox
title: 🧰 My Ventoy USB Toolbox
description: "One 500 GB USB drive with a USB-A plug on one end and USB-C on the other: a themed Ventoy boot menu with 40 rescue, backup, diagnostic and live systems, plus storage partitions that work on Windows, macOS, Linux and Android."
created: 2026-12-13
modified: 2026-12-23T02:12:48.088Z
published: 2026-12-23T02:12:48.088Z
tags:
  - tools
  - ventoy
  - boot
  - sysadmin
draft: false
---

### Why one drive for everything

When a computer won't start, you need the right tool, on a drive that plugs into that computer, right now. I used to keep a drawer of USB sticks, each with one ISO written to it, and none of them were labelled. Now I carry one drive that boots about forty different tools and still has room for my files.

### The hardware

The drive is a **Silicon Power DS72**, 500 GB (465.8 GB usable). It has a **USB-A** plug on one end and a **USB-C** plug on the other, so it fits an old desktop, a recent laptop, or a phone without an adapter. It is a small SSD rather than a basic flash stick, so copying a 5 GB ISO onto it takes seconds, and live systems feel responsive when they run from it.

### How it is partitioned

| # | Name | File system | Size | What it holds |
|---|---|---|---|---|
| 1 | Ventoy | exFAT | 65.7 GB | The boot images, sorted in folders |
| 2 | VTOYEFI | FAT | 32 MB | Ventoy's own boot loader (UEFI and BIOS) |
| 3 | Data | exFAT | 128 GB | Everyday files, tools, a Kali folder, BIOS updates |
| 4 | (Linux) | Linux file system | 16 GB | Space for Linux |
| 5 | Backup | exFAT | 256 GB | Backups of my phone and Linux machines |

The first two partitions belong to Ventoy. When I installed it, I asked Ventoy to leave space free at the end of the disk, and I created the other three partitions in that space. **exFAT** is the key choice: Windows, macOS, Linux and Android can all read and write it, and it has no 4 GB limit per file, which matters for ISOs of 5 to 22 GB.

### How Ventoy works

Most tools that make a bootable USB stick (Rufus, Etcher) write one image to the whole drive. Ventoy works differently: you install it once, and afterwards you **copy ISO, WIM, IMG, VHD or EFI files onto the drive like any other file**. At boot, Ventoy's menu (based on GRUB 2) lists every image it finds, and starts the one you pick directly from the file, without unpacking it. Adding a tool means copying a file; updating one means replacing it.

### What the menu looks like

The drive opens in **tree view**: one entry per folder, each with its own icon, and a one-line hint at the bottom that explains the selected folder.

![[Blog/Media/Ventoy/ventoy-menu-root.webp|The main menu: one entry per category]]

Opening a folder shows the images inside it. Each one gets an icon that matches its system: Kali's dragon, Arch for BlackArch, Steam for HoloISO, the BSD daemon for NomadBSD.

![[Blog/Media/Ventoy/ventoy-menu-os.webp|Inside OPERATING_SYSTEMS]]

*These two images are drawn from the drive's own theme files (layout, colours, icons, selection bar), at the menu's 1440 × 900 resolution; on screen, the text uses GRUB's Unifont.*

### What is on it

- **Antivirus**: Malwarebytes.
- **Backup and recovery**: Acronis Cyber Backup, Acronis True Image, AOMEI Backupper, EaseUS Data Recovery Wizard and Todo Backup, Elcomsoft System Recovery, Macrium Reflect, MiniTool Power Data Recovery and ShadowMaker, Rescuezilla, Symantec Ghost.
- **Boot repair**: Boot-Repair-Disk, BootIt Bare Metal, EasyUEFI, Rescatux, Super GRUB2 Disk.
- **Diagnostics**: HDAT2, MemTest86 and MemTest86+, SpinRite, Ultimate Boot CD.
- **Operating systems**: BlackArch, FireISO, HoloISO, Kali Linux (installer and live), NomadBSD.
- **Partition tools**: Acronis Disk Director, AOMEI Partition Assistant, Clonezilla, DiskGenius, EaseUS Partition Master, GParted, MiniTool Partition Wizard, Paragon Hard Disk Manager, Parted Magic, ShredOS.
- **Windows recovery**: recovery environments for Windows 8, 10 and 11.

Many of the Windows tools are `.wim` files: Windows PE images, which Ventoy boots with its WIM boot mode.

### How I customised it

Everything is set in one file, `ventoy/ventoy.json`, which I edited with **VentoyPlugson**, Ventoy's configuration tool that runs in the browser. It has five parts.

**1. Tree view by default.** Without this, Ventoy shows every image in one long list. With it, the menu starts with the folders.

```json
"control": [ { "VTOY_DEFAULT_MENU_MODE": "1" } ]
```

**2. A theme.** The theme is a GRUB 2 theme (`theme.txt`) based on the *pop* theme, itself inspired by Vimix and Dracula: a black background, a menu centred on the screen, 32-pixel icons, and a rounded selection bar made of three small images (`select_w.png`, `select_c.png`, `select_e.png`). I changed its colours to the **Catppuccin Mocha** palette: pale lavender text (`#CDD6F4`), a dark selection bar (`#313244`) and blue accents (`#89b4fa`). The screen resolution is fixed so the layout looks the same on every computer.

```json
"theme": {
  "file": "/ventoy/theme/theme.txt",
  "gfxmode": "1440x900",
  "ventoy_color": "#89b4fa",
  "fonts": [ "/ventoy/theme/font.pf2" ]
}
```

**3. A hint for each folder.** `menu_tip` shows one sentence under the menu when a folder is selected, so someone else could use the drive without asking me.

```json
{ "dir": "/BOOT_REPAIR", "tip": "Fix problems with the system not booting." }
```

**4. An icon for each entry.** `menu_class` gives an icon to a folder (`dir`) or to every file whose name contains some text (`key`). One rule for `kali-` covers every Kali image, today's and the next ones.

```json
{ "dir": "/DIAGNOSTIC_TOOLS/MemTest86", "class": "memtest" },
{ "key": "kali-", "class": "kali" }
```

**5. Persistence for Kali.** A live system normally forgets everything when you shut it down. Ventoy can attach a file to an ISO as its persistent storage; I use a 1 GB file (`persistence/persistence_xfs_1GB_persistence.dat`) so Kali live keeps my settings and files between boots. The link is made by the ISO's exact path, so when I replace the ISO with a newer version, I have to update the path in `ventoy.json` too.

### What I learned

- **Organise by task, not by name.** At 2 a.m. with a broken PC, "BOOT_REPAIR" is easier to find than a list of forty file names.
- **Leave room after Ventoy.** Reserving space at install time is what let me add storage partitions, and Ventoy upgrades leave them alone.
- **exFAT everywhere.** One file system that every system can read is what makes the drive useful on a phone as much as on a PC.
- **Keep the configuration with the drive.** Because the menu, theme and icons live in `ventoy/` on the drive itself, copying that folder is enough to rebuild the same menu on another drive.

### Tools I used

- **[Ventoy](https://www.ventoy.net)** and **VentoyPlugson**: the boot menu and its configuration.
- **A GRUB 2 theme** based on *pop*, with the **[Catppuccin](https://catppuccin.com)** Mocha colours.
- **A partition editor** for the three extra partitions in the space Ventoy left free.
