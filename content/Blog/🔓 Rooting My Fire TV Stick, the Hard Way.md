---
publish: true
title: 🔓 Rooting My Fire TV Stick, the Hard Way
description: "Root, an unlocked bootloader, Magisk and a way to update the firmware that never touches Amazon's own OTA service: a kernel exploit, a bootloader unlock tool, and a firmware sideload abusing a system-level bug, chained together on a Fire TV Stick 4K Plus."
created: 2026-12-24
modified: 2026-12-24T17:29:22.808Z
published: 2026-12-24T17:29:22.808Z
tags:
  - security
  - android
  - fire-tv
  - root
draft: false
---

### The short version

The same **Fire TV Stick 4K Plus** [I paired a Bluetooth remote to](/blog/ugoos-ur02-fire-tv-stick) is now rooted, with its bootloader unlocked and **Magisk** installed. Getting there took three separate tools, chained in order:
1. a kernel exploit for the first root shell,
2. a bootloader-unlock tool that needs that root to run,
3. and TWRP to flash Magisk for good.

Along the way, root let me turn off Amazon's own update service, so the stick never gets silently patched back to stock. The root exploit itself only supports certain firmware builds, and mine wasn't on one, so before any of that chain would run, I first had to get the stick onto a supported build, again without letting Amazon's OTA servers near it. A second, unrelated bug let me sideload an official firmware image myself, locally; the same trick then stands ready whenever I want an update on my own terms.

This wasn't the device's first time being pried open, either. When I got the stick about a year ago I'd already switched its OTA updates off once, using a **system_user** privilege-escalation (the same class of bug behind Step 1) to gain a system-level shell. Older Fire TV hardware offered a blunter way in: shorting a pair of pins on the board to force it into its boot ROM. Amazon closed that off with a hardware revision on the 2nd-generation sticks, so by the time mine arrived, that software exploit was the only door left.

None of this is specific to my device. The tools are public, made by independent researchers and enthusiasts for this exact hardware family (Amazon code names it **karat**/**mantra**: the Fire TV Stick 4K 2nd Gen, 4K Max 2nd Gen and 4K Plus 2nd Gen), and the bootloader-unlock tool is explicit that the real instructions live in its XDA thread, not in the files themselves, because getting a step wrong there can hard-brick the device. I'm not reproducing that thread here; I'm explaining what each part did and why it worked, since all of it is visible in the device's own logs.

### The hardware, again

| | |
|---|---|
| Model | Fire TV Stick 4K Plus, `AFTMA08C15` |
| Codename | `karat` (`mantra` board) |
| Firmware at the start | Fire OS 8.1.4.9, build `RS8149.3133N` |
| Base | Android 11, API level 30 |
| Fingerprint | `Amazon/karat/karat:11/RS8149.3133N/0028723395972:user/amz-p,release-keys` |

### Step 1: a rootable firmware, sideloaded without Amazon's OTA

Before any of the root chain could start I hit a wall: **GhostLock**, the kernel exploit I'd use for the first root shell, only knows how to root a fixed set of firmware builds, and the stick wasn't on one. Its kernel wasn't in GhostLock's table, so the tool bailed out every time, over both wireless and USB ADB. The fix was to put a supported build on the device myself, locally, without handing it back to an OTA server to do it. The way through was a completely separate bug: **CVE-2024-31317**, a *system_user* privilege-escalation credited to **Pro-me3us**, who also wrote the small script that uses it, `updater.sh`. (It's the same class of bug I'd used a year earlier to switch OTA off in the first place, and the one I'd reach for again for any deliberate firmware update later, on my own terms.)

The trick is in how it gets a privileged shell. Android exposes a debug setting, `hidden_api_blacklist_exemptions`, as a plain string that `settings put` can write without special privileges. The *value* of that string, though, is parsed elsewhere by a privileged system service using an unsafe method that treats parts of it as a serialized object description, including an `--invoke-with` field. That field is meant for an app's own debug wrapper; here, it gets turned into an argument list that spawns `toybox nc` as a listener, running as the UID behind the OTA-update system service itself, not as the ADB shell user:

```text
settings put global hidden_api_blacklist_exemptions "LClass1;->method1(
10
--runtime-args
--setuid=$TARGET_UID
--setgid=2001
--runtime-flags=2049
--mount-external-full
--setgroups=3003
--nice-name=runnetcat
--seinfo=default:privapp:targetSdkVersion=28:complete
--invoke-with
toybox nc -s 127.0.0.1 -p 4321 -L /system/bin/sh -l;
"
```

Once that privileged listener is up, the script pipes the device's own official firmware file into it over a local socket, has the privileged side write it to `/data/ota_package/update.bin` (the exact path Amazon's own updater would use), generates the matching `block.map`, and reboots straight to recovery to apply it:

![[Blog/Media/FireTVRoot/updater-sideload.png|updater.sh moving a 776 MB firmware image into place through CVE-2024-31317, then rebooting to recovery]]

That transfer is 776,860,425 bytes, verified byte-for-byte before the reboot. Nothing here ever contacts an Amazon update server: the file comes from disk, the privilege comes from the bug, and recovery is what actually flashes it, exactly as if Amazon's own OTA client had delivered it, minus Amazon's own OTA client. Kept alongside it, ready but not pictured here, is a small recovery-flashable zip (`post-ota-karat`) whose only job is to put Magisk's policy patches, `sepolicy.rules` and `adbd.patch` back in place after a manual firmware bump like this one, so a from-scratch GhostLock run isn't needed every time.

A practical aside, since those failures had me cycling through every connection I had: USB ADB on this stick only comes up over a direct cable to the PC. It doesn't work through the Y-splitter I normally keep attached (the adapter that turns the stick's single USB port into power plus a socket for an external drive), so all of this was done either on a direct USB cable or over wireless ADB, never through the Y-cable.

### Step 2: a root shell, from a kernel bug

With the stick finally on a build GhostLock recognizes, the real rooting could begin. Fire OS ships locked down: no root, a locked bootloader, and the usual Android protections, including **KASLR**, which moves the kernel's code to a random address on every boot so an attacker can't just hard-code where its internals live.

**GhostLock** (`ghostlock-karat`) gets past all of that from userspace, over ADB, with no code running on the device beforehand. It pushes one binary (`preload`), the device reboots, and the binary runs through two stages:

**Finding the kernel first.** GhostLock leaks the KASLR slide with a side channel: it times how long certain operations take, using the CPU's own cycle counter (`HW_CPU_CYCLES`), and from hundreds of samples builds a histogram of which kernel addresses it can "see" through timing differences. The log shows this directly:

```text
[*] Slide leak: strategy=HW_CPU_CYCLES samples=906 ktext_ptrs=3978
[*] Slide leak: kmin=ffffffd2126900b8 kmax=ffffffd213889388 span=17MB
[*] Slide leak: densest_bucket=ffffffd212600000 hits=2735  first_bucket=ffffffd212600000 (>273)
[*] Slide leak: chosen text_start(+0x0)=ffffffd212600000
[+] KASLR base=ffffffd212680000 slide=0000001202680000
```

Out of 3978 candidate pointers, one 2 MB bucket of addresses comes up 2735 times: far more than chance, so that's where the kernel's code actually starts. Once it has that one address, KASLR stops mattering: every other kernel structure is now just a fixed offset away.

**Then escalating.** With the kernel located, GhostLock runs what its own log calls a **root chain**: a sequence of short-lived processes (`Stage started pid=...`), each synchronizing with the next through `futex_requeue_pi`, a Linux primitive meant for implementing priority-inheriting locks efficiently. Used the way it's used here, across several chained stages, it's the actual privilege-escalation primitive (the full write-up of why this specific futex operation is exploitable isn't published by the tool's author as far as I'm aware).

The whole run, end to end, including the OTA cleanup:

![[Blog/Media/FireTVRoot/ghostlock-exploit.png|GhostLock locating the kernel: Fire OS build match, then the full KASLR leak]]

![[Blog/Media/FireTVRoot/root-achieved.png|The root chain finishing: OTA packages disabled, an su daemon started, root@karat prompt]]

Two things happen right after root lands, both visible in that second screenshot:

- **`su` gets installed**, written straight into `/system/xbin/su` and `/data/local/tmp/su`, with its own daemon listening on a local socket. This is a temporary root: real, but gone on reboot unless something more permanent takes over, which is what Magisk is for later.
- **Amazon's own update service gets disabled**: `pm disable` and `pm clear` against `com.amazon.device.software.ota`, its `.override` companion, `com.amazon.sneakpeek` and `com.amazon.client.metrics`. From this point on, the stick can't silently pull down an OTA and undo any of this.

### Step 3: unlocking the bootloader

A rooted system can still be overwritten by a locked bootloader at the next official update, so the next tool, **amonet-karat**, unlocks it. It refuses to run until it can confirm root is already there (`su -c id` reporting `uid=0`), then pushes its own `unlock` binary and runs it as root. On this hardware the unlock works by writing new **IDME** data, the Amazon-specific NVRAM area that (among other things) records the device's lock state:

![[Blog/Media/FireTVRoot/bootloader-unlock.png|amonet-karat unlocking the bootloader and rebooting into TWRP]]

`Unlock OK`, then straight into **TWRP**, the custom recovery amonet also puts in place. From here the device can have system partitions written to directly, which stock Fire OS would never allow.

### Step 4: Magisk, from TWRP

GhostLock's root doesn't survive a reboot, and shouldn't have to: TWRP can flash **Magisk**, which patches the boot image itself so root comes back on every boot, managed through an app instead of a raw `su` binary:

![[Blog/Media/FireTVRoot/magisk-twrp-install.png|Flashing Magisk 31.1 from TWRP, then wiping cache]]

`adb shell twrp install /sdcard/Magisk-v31.1.zip` patches the ramdisk and reflashes the boot partition; wiping cache afterward is routine TWRP housekeeping, not Magisk-specific. After this, root is permanent and the GhostLock/amonet steps don't need to run again, unless the boot image is ever replaced, which is exactly what the firmware sideload in Step 1 does. That is what the recovery-flashable `post-ota-karat` zip is for: it puts Magisk's patches back after a manual firmware change, so none of this has to be redone from scratch.

### Why this order, specifically

The root chain's own dependencies force most of the sequence; the firmware step sits in front of all of it for a different reason:

1. **The CVE-2024-31317 sideload needs nothing from the chain**: it's a separate bug in stock Fire OS, reachable from an ordinary ADB shell whether or not you have root. That independence is why it goes first: GhostLock only supports certain firmware builds and the stick wasn't on one, so this is what got it there. The same independence is why it still works afterward for taking an official update on my own terms: it never relied on Amazon's channels to begin with.
2. **GhostLock needs nothing but ADB access** (and a supported build, now in place), which is why it's the first of the actual root steps.
3. **amonet-karat needs root**, checked explicitly (`su -c id`), because unlocking the bootloader this way means running a binary as root that talks to low-level device state; it won't even start otherwise.
4. **Magisk needs TWRP**, which only exists because amonet put it there when it unlocked the bootloader.

### What I learned

- **A privileged shell beats a locked menu.** Just like the remote-pairing fix, every one of these steps replaces something stock Fire OS would do through its own closed logic (an OTA check, a bootloader check, a settings write) with the same underlying Android or Linux mechanism, driven directly.
- **A side channel doesn't need a crash.** GhostLock never reads kernel memory directly; it only measures how long things take, and that was enough to defeat KASLR.
- **The interesting part is the chaining, not any single tool.** Each piece was built for a different job and clears exactly one barrier: a timing side-channel locates the kernel, a futex primitive escalates to root, amonet-karat rides on that root to unlock the bootloader, TWRP flashes Magisk, and a separate bug handles firmware. On its own none of them roots the device; combined in the right order they take it from a locked retail stick to permanent root. There's rarely a one-click magic exploit, just a chain of narrow tools, each pointed at one small step of a larger goal.

### Tools I used

- **GhostLock** (`ghostlock-karat`): the kernel exploit and root chain, from the ["TEMP ROOT" Fire TV Stick 4K 2nd Gen series (karat/mantra) thread](https://xdaforums.com/t/temp-root-fire-tv-stick-4k-2nd-gen-series-karat-mantra.4798627/) on XDA.
- **amonet-karat**, by **R0rt1z2**: bootloader unlock, TWRP and unbrick, from the [unlock/root/TWRP/unbrick thread](https://xdaforums.com/t/unlock-root-twrp-unbrick-fire-tv-stick-4k-2nd-gen-series-karat-mantra.4798951/) for this same device family.
- **[Magisk](https://github.com/topjohnwu/Magisk)**: systemless root that survives a reboot.
- **TWRP**: the custom recovery amonet-karat installs, used here to flash Magisk.
- **`updater.sh`**, by **Pro-me3us**: the local firmware sideload using CVE-2024-31317, discussed in the [system_user exploit thread](https://xdaforums.com/t/system-user-fire-cube-stick-tv-tablet-ps7704-fireos7-rs8149-fireos8.4759215/) for this chipset family.
- **[adbLink](https://www.jocala.com/)**: ADB with a graphical interface, used throughout for pushing files and driving `adb shell`.

Sources and further reading:

- [CVE Record: CVE-2026-43499](https://www.cve.org/CVERecord?id=CVE-2026-43499), GhostLock
- [CVE-2024-31317](https://nvd.nist.gov/vuln/detail/CVE-2024-31317), in the National Vulnerability Database
- [`futex(2)`](https://man7.org/linux/man-pages/man2/futex.2.html) and its `FUTEX_CMP_REQUEUE_PI` operation, in the Linux man pages
- [Kernel address space layout randomization](https://lwn.net/Articles/569635/), on LWN
