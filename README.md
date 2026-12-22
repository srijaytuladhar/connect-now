# Connect Now

A prototype digital business card app: create an account, build a profile, and share it with
another phone by QR code or NFC. Built with Expo SDK 58, TypeScript and Expo Router. There is no
backend; everything stays on the phone.

## Run it in Expo Go (Android)

1. Install **Expo Go** from Google Play (it must support SDK 58).
2. Put the phone and the computer on the same Wi-Fi network.
3. In this folder:

   ```powershell
   npm install
   ```

   ```powershell
   npx expo start
   ```

4. In Expo Go, tap **Scan QR code** and scan the code shown in the terminal.

No APK or development build is needed for anything except NFC.

**If the phone cannot connect:**

- Allow Node.js through the Windows firewall on private networks, or
- run `npx expo start --tunnel` (it asks to install a helper the first time), or
- connect by USB with USB debugging on, then press `a` in the Expo terminal.

**If Expo Go says the project is incompatible:** update Expo Go. For a USB-connected Android
phone, pressing `a` installs a matching version.

**iPhone:** Expo Go on a physical iPhone requires you to run `npx expo login` and sign in to
the same Expo account in Expo Go.

## Try it without signing up

The welcome and log-in screens have buttons for two ready-made people, **Srijay Tuladhar** and
**Kumar Tamang**. Their details are in `lib/demoUsers.ts`. Edits made in the app are kept on that
device; changing the file does not overwrite a person who has already been used there, but a
detail they never had is added the next time you log in as them. Both come with a sample office
card (`assets/cards`, redrawn with `python scripts/demo-cards.py`).

To try sharing with two phones, log in as one person on each.

## Light and dark mode

The app follows the phone's setting until you choose otherwise. Tap the sun or moon on the welcome or
home screen, or pick **System**, **Light** or **Dark** under **Settings → Appearance**. The choice is
remembered on that device.

## Run it in a browser

With `npx expo start` running, open <http://localhost:8081> on this computer (or press `w` in
the Expo terminal). The same server serves your phone and the browser.

The browser and the phone each keep their own accounts, so a profile made on one does not appear
on the other. Scanning in the browser needs a webcam and camera permission. NFC is not available.

## Test QR sharing

The code is drawn as a circle with your initials in the middle (`lib/qrArt.ts`). It holds the same
data as an ordinary QR code. The squares are small for large profiles, so keep the screen bright and
hold the other phone 10–20 cm away.

### With two phones

1. Open the project in Expo Go on both phones.
2. On each phone, create an account and complete the profile.
3. Phone A: tap **Connect**, the round button in the bottom bar, then **Share**.
4. Phone B: tap **Connect**, then **Receive**, allow the camera, and point it at phone A.
5. Phone B shows phone A's card. Tap **Connect** to save them to **Contacts**.

### With one phone

1. Create the test codes on your computer:

   ```powershell
   node scripts/sample-qr.js
   ```

2. Open `scripts/sample-profile.png` on the computer screen and scan it from the phone. You
   should see the card for "Sam Sample".
3. Scan `scripts/sample-invalid.png`. You should see "This QR code is not a Connect Now code."

## NFC sharing

NFC does **not** work in Expo Go, which does not contain the NFC code. In Expo Go the two NFC
buttons show a message saying so. To use NFC you have to build the app.

**You need:** two Android phones with NFC, and Android Studio on the computer (it provides the
Java and Android build tools).

**Build and install** (once per phone, connected by USB with USB debugging on):

```powershell
npx expo run:android --variant release --device
```

This creates an APK and installs it. A release build runs without the computer. The first run
asks for an Android package name, such as `com.yourname.profileshare`.

**Share a profile:**

1. Turn NFC on in both phones and open the app on both.
2. Sender: **Connect → NFC → Share via NFC**, and keep that screen open.
3. Receiver: **Connect → NFC → Receive via NFC**.
4. Hold the backs of the phones together until the card appears.

**How it works:** the sending phone behaves like an NFC tag (host card emulation) and the
receiving phone reads it. `lib/nfc/` holds the code, and `plugins/withNfcSharing.js` adds the
Android settings during the build.

## Checks

```powershell
npx tsc --noEmit
```

```powershell
npx expo lint
```

```powershell
npx expo-doctor
```

## Project layout

| Folder | Contents |
| --- | --- |
| `app/` | Screens and navigation (Expo Router) |
| `components/` | Reusable UI, including the profile card and form fields |
| `store/` | Zustand stores, saved to AsyncStorage |
| `lib/` | Hashing, dates, validation, QR payload, share channels, NFC |
| `plugins/` | Android settings for NFC, applied when the app is built |
| `types/` | Shared types |
| `constants/theme.ts` | Colours, spacing and type sizes for light and dark mode |

## Known limitations of the prototype

**Accounts and data**

- Accounts exist only on the phone where they were created. There is no sync or backup, and
  clearing Expo Go's storage or uninstalling it deletes everything.
- There is no password reset, email verification or account deletion.
- Passwords are stored as salted SHA-256 hashes. That is fine for a prototype, but a real
  product needs a slow password hash on a server.
- AsyncStorage is not encrypted.

**Sharing**

- The QR code holds your profile, including your address, as readable text. Anyone who can see
  or photograph it can read it.
- Codes are not signed, so a scanned profile cannot be proven to be from the person it names.
- Saved contacts are a copy taken when you tapped Connect. Scan the person again to update it.
- Profile photos and office card pictures stay on your phone; they are not sent to others.
- A warning appears above about 1,200 bytes. Above 2,953 bytes no QR code can be made.
- Profiles are limited to 20 education and 20 work entries.
- NFC works between Android phones only, needs a built app, and both screens must be on and
  unlocked. iPhones cannot send or receive by NFC in this app.
- NFC has not been tried on real phones yet.
- Chat is not built yet: it needs a server.

**Platform**

- Android and iOS are the targets. The browser version is for trying the app out: it has no
  NFC, and its date fields are the browser's own.
- Keep `react-dom` at the same version as `react`, or a clean install fails.
