---
publish: true
permalink: blog/ugoos-ur02-fire-tv-stick
title: 📺 Pairing an Ugoos UR02 Remote with a Fire TV Stick
description: My Fire TV Stick 4K Plus never detected the Ugoos UR02 Bluetooth remote. Bonding it from nRF Connect, a free Bluetooth tool, fixed it, even after a restart. The steps, and why they work.
created: 2026-01-09
modified: 2026-12-23T15:34:39.584Z
published: 2026-12-23T15:34:39.584Z
tags:
  - troubleshooting
  - bluetooth
  - android
  - fire-tv
draft: false
---

### The short version

My Fire TV Stick 4K Plus never detected my **Ugoos UR02** Bluetooth remote. The fix was to skip Fire TV's own pairing menu: I installed **nRF Connect**, a free Bluetooth tool, on the stick and paired the remote from there. The buttons and the air mouse now work properly, even after a restart. The microphone button doesn't work yet.

I first shared this fix on the XDA forums. This post adds the technical side: what each step does, and why it works.

### The hardware

| | Ugoos UR02 | Fire TV Stick 4K Plus |
|---|---|---|
| Type | Remote with 24 buttons | Streaming stick, model `AFTMA08C15` |
| System | Its own firmware | Fire OS 8, based on Android 11 (API level 30) |
| Bluetooth | Compatible with 4.1, 4.2 and 5.0 | 5.2, with Bluetooth LE |
| Also has | Infrared, gyroscope (air mouse), microphone | Wi-Fi 6, 2 GB of memory, 8 GB of storage |
| Power | 2 AAA batteries | USB |

These are the button combinations that matter here, from the remote's manual:

![[Blog/Media/UR02/ur02-buttons.webp|The UR02's buttons, redrawn from its manual]]

### What I tried first

The remote didn't show up on the Fire TV Stick, no matter what I did:

- Putting it in pairing mode (**Volume +** and **Menu** held until the blue light flashes).
- Taking the batteries out and putting them back in.
- Restarting the Fire TV Stick.

Then I connected it to my phone, and it worked fine. I also used the phone to look for a firmware update, and there was none. So the remote was fine, and the problem was on the Fire TV side.

Next, I tried several ADB commands (ADB is Android's command-line tool for controlling a device from a computer). All of them gave zero scan results, even this one:

```shell
adb shell dumpsys bluetooth_manager
```

That command reports the state of Bluetooth and the devices that are *already* paired. It doesn't start a scan, so it can't find a new remote. I needed something that could scan for Bluetooth LE devices itself, on the stick. That is how I found **nRF Connect**, made by Nordic Semiconductor for people who develop Bluetooth devices.

### The fix, step by step

> [!note] My stick is modified, but not rooted
> It is what people often call "jailbroken": I use another launcher, apps from outside Amazon's store, and **Shizuku**, which gives apps the same access as ADB. The steps below need none of that, only ADB debugging, which is an option in Fire TV's own settings. I've only tested them on this stick (Fire OS 8.1.4.8), so I can't say whether an unmodified one has the same pairing problem.

**1. Turn on ADB on the Fire TV Stick.** Go to **Settings → My Fire TV → About** and press the device's name seven times. This unlocks **Developer Options**, one level up, where you turn on **ADB Debugging**.

**2. Connect from a computer.** I used **adbLink**, which does this with buttons instead of commands. The stick's IP address is in **Settings → My Fire TV → About → Network**. On the command line, it is:

```shell
adb connect <ip-address>:5555
```

The first time, the TV asks whether to allow the connection: accept it.

**3. Install nRF Connect.** Download the APK from Nordic's GitHub releases, then install it with adbLink or with:

```shell
adb install nRF.Connect.4.29.1.apk
```

**4. Put the remote in pairing mode.** Hold **Volume +** and **Menu** for about three seconds, until the blue light flashes.

**5. Find the remote and connect.** In nRF Connect, open the **Scanner** tab, press **Scan** (1), find **UR02** and choose **Connect** (2).

**6. Bond it.** Open the **⋮** menu and choose **Bond** (3). The menu is at the top right of the remote's own tab, which opens when you connect, and also next to **Connect** in the list.

![[Blog/Media/UR02/nrf-bond-menu.webp|Scan, connect, then Bond in the menu]]

That's it: the remote now controls the Fire TV Stick.

> [!tip] If UR02 isn't in the scanner's list
> - Disconnect it from any other device first, such as a phone.
> - Reset the remote with **Back** and **Menu**, then start pairing mode again. This also erases the infrared codes it has learned.
> - Allow nRF Connect to use your location if it asks, and keep location turned on. Android 11 hides Bluetooth scan results from apps without it.

### Why it works

The UR02 is a **HID** device (Human Interface Device), the same family as keyboards and mice. Over Bluetooth LE, a HID device has to be **bonded** before it can send anything: both sides agree on an encryption key and save it for next time. Being connected isn't enough.

On Android, the system does the bonding, not the app. An app can only ask for it, with a function called `createBond()`. So it doesn't matter which app asks: the result is the same as pairing from the settings.

![[Blog/Media/UR02/bond-path.webp|Two ways to ask for the same pairing: only the second one worked]]

Fire OS 8 is based on Android 11, whose source code is public. It shows what happens next:

1. **Android sees that the remote is a HID device** and allows it as an input device (`PhonePolicy.java`).
2. **It encrypts the connection** with the saved key, then reads the buttons and movements (`bta_hh_le.cc`).
3. **It saves the remote's details with the bond.** When Bluetooth starts, it loads them again and waits for the remote to reconnect (`btif_storage.cc`). That is why the remote still works after a restart.

Amazon modifies Android for Fire OS, so its version may differ in places, but this matches what I see on my stick.

#### What the remote announces

In pairing mode, the remote keeps sending a short message that says what it is. The **Raw** button in the scanner shows that message byte by byte:

![[Blog/Media/UR02/nrf-raw-data.webp|The UR02's announcement, as raw data]]

Each row has a length, a type and a value. Numbers of two bytes are sent in reverse order, so `0x1218` means `0x1812`. Decoded, without the repeated rows:

| Type | Value | Meaning |
|---|---|---|
| `0x01` | `0x05` | Can be discovered for a limited time; Bluetooth LE only |
| `0x03` | `0x1218` | Offers service `0x1812`: HID |
| `0x09` | `0x55523032` | Its name, in ASCII: "UR02" |
| `0x19` | `0x8001` | Appearance `0x0180` (384): remote control |
| `0xFF` | `0x5D005566` | Manufacturer data, with Realtek's company number (`0x005D`) |

So the remote clearly says that it is a remote control and a HID device. The stick can handle that too: nRF Connect's **Device information** page lists "Native HID supported: YES". Neither side is missing anything, which again points at Fire TV's pairing menu.

#### What nRF Connect can and can't see

A Bluetooth LE device describes itself as a list of *services*, each with a standard number. These are the ones for a HID device:

| Number | Name | What it holds |
|---|---|---|
| `0x1812` | HID service | Groups everything below |
| `0x2A4A` | HID Information | Version and basic abilities |
| `0x2A4B` | Report Map | Describes the buttons and axes the device has |
| `0x2A4C` | HID Control Point | Tells the device when the host sleeps or wakes |
| `0x2A4D` | Report | The button presses and movements themselves |

Android lets apps see that these exist, but not read the last four: that needs a permission reserved for the system (`BLUETOOTH_PRIVILEGED`). It is a security measure, because otherwise any app could record what you type on a Bluetooth keyboard. So nRF Connect can start the pairing, but it can't read the buttons you press.

### Checking the result

The remote doesn't appear in Fire TV's list of **Other Bluetooth Devices**, even though it works. As far as I understand, Fire TV filters which HID devices it shows there, but I haven't seen Amazon confirm it.

nRF Connect's **Bonded** tab shows the devices that Android itself has paired. The UR02 is there, next to Amazon's own remote:

![[Blog/Media/UR02/nrf-bonded.webp|Both remotes are bonded, as far as Android is concerned]]

From a computer, these two commands also look past Fire TV's menu:

```shell
adb shell dumpsys bluetooth_manager
adb shell dumpsys input
```

The first one lists paired devices under `Bonded devices`. On my stick it shows their addresses but not their names; nRF Connect shows the remote's address under its name.

The second one lists the devices Android accepts input from right now, so press a button on the remote first: while it sleeps, it isn't in the list. My single remote appears as three devices:

```text
15: UR02 Keyboard
16: UR02 Consumer Control
17: UR02 Mouse
```

"Consumer control" is HID's name for keys such as volume and play, and the mouse is the air mouse.

### What still doesn't work

The **microphone button** doesn't work on the Fire TV Stick yet. HID covers buttons and movement; voice usually travels separately. The UR02 only announces the HID service, but a device can have more services than it announces. Once connected, nRF Connect lists all of them:

| Number | What it is |
|---|---|
| `0x1800` | Generic Access: name and appearance |
| `0x180A` | Device Information |
| `0x1812` | HID: the buttons and the air mouse |
| `0x180F` | Battery level |
| `00010203-0405-0607-0809-0a0b0c0d1912` | Probably firmware updates: another device uses the same number for a service whose content is named "OTA" (over the air) |
| `0x1920` | Unknown |
| `ab5e0001-5a21-4f05-bc7d-af01f617b664` | Android TV's remote service, which carries the voice |

The last one is the interesting one. nRF Connect calls it an "Unknown Service", but Android 11's source code has a name for it: `ANDROID_TV_REMOTE_SERVICE_UUID` (`GattService.java`). So the UR02 most likely sends voice the way Google's Android TV expects it.

The button itself works: `adb shell getevent -lt` shows a `KEY_VOICECOMMAND` each time I press it. The voice is what gets lost, for two reasons:

1. **Fire OS doesn't pick it up.** Amazon's remote has its own driver on the stick (`FireTV remote`), while the UR02 gets the generic one (`hid-generic`), which only handles buttons and movement.
2. **Apps aren't allowed to.** Android 11 reserves this service for the system, like the HID reports above. When nRF Connect asks for the voice data, Fire OS refuses, and the log says so:

```text
BtGatt.GattService: registerForNotification() - permission check failed!
```

ADB doesn't have the missing permission either, so without root I don't see a way to use this microphone directly on the stick.

### What I learned

- **Test with a second device early.** Connecting the remote to my phone ruled out a faulty remote.
- **"Not in the menu" doesn't mean "not supported".** The settings screen is only one way to reach the system underneath.
- **Know what a command really shows.** An empty result from a tool that doesn't scan says nothing about what is nearby.
- **Developer tools are good repair tools.** nRF Connect is made for engineers, but it shows what a normal settings menu hides.

### Tools I used

- **[nRF Connect for Mobile](https://github.com/NordicSemiconductor/Android-nRF-Connect/releases)**: the Bluetooth LE scanner that did the pairing.
- **[adbLink](https://www.jocala.com/)**: ADB with a graphical interface, for Windows, macOS and Linux.
- **ADB**: Android's command-line tool.
- **[scrcpy](https://github.com/Genymobile/scrcpy)**: shows the stick's screen on a computer; I used it for the screenshots.

Sources and further reading:

- [My original thread on XDA](https://xdaforums.com/t/ugoos-ur02-bt-remote-pairing-on-fire-tv-stick-nrf-connect-fix.4775000/)
- [Ugoos UR02](https://www.ugoos.com/ugoos-bt-remote-control-ur02): specifications and manual
- [Fire TV device specifications](https://developer.amazon.com/docs/device-specs/device-specifications-fire-tv-streaming-media-player.html?v=ftvstick4k) and [connecting to Fire TV with ADB](https://developer.amazon.com/docs/fire-tv/connecting-adb-to-device.html), from Amazon
- [`createBond()`](https://developer.android.com/reference/android/bluetooth/BluetoothDevice#createBond()) in Android's documentation
- Android 11 source code: [`PhonePolicy.java`](https://android.googlesource.com/platform/packages/apps/Bluetooth/+/refs/heads/android11-release/src/com/android/bluetooth/btservice/PhonePolicy.java), [`GattService.java`](https://android.googlesource.com/platform/packages/apps/Bluetooth/+/refs/heads/android11-release/src/com/android/bluetooth/gatt/GattService.java), [`bta_hh_le.cc`](https://android.googlesource.com/platform/system/bt/+/refs/heads/android11-release/bta/hh/bta_hh_le.cc) and [`btif_storage.cc`](https://android.googlesource.com/platform/system/bt/+/refs/heads/android11-release/btif/src/btif_storage.cc)
- [Bluetooth Assigned Numbers](https://www.bluetooth.com/specifications/assigned-numbers/): what the types, services and company numbers mean
- [Android's change that restricts the TV remote service](https://android.googlesource.com/platform/packages/apps/Bluetooth/+/6eb99333898d8b3f5ef056e38b6726b84e9f50aa), which says that it carries the microphone's audio
- [Services of a Bluetooth thermometer](https://gist.github.com/qwandor/39f97d84854e0f1fcdae00b8a130c0f3), the device with the same "OTA" service
- [Zephyr's HID over GATT sample](https://docs.zephyrproject.org/latest/samples/bluetooth/peripheral_hogp/README.html): a Bluetooth remote seen from the device's side
