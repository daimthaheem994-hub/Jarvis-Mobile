# JARVIS Android starter

This is a first, limited Android voice-assistant build for testing on an Android phone.

## What works in this starter
- Tap-to-talk speech recognition using the phone's Android speech recognition service (`ur-PK`).
- Spoken response using Android text-to-speech (`ur-PK`, if the phone has that voice installed).
- Opens WhatsApp, YouTube and Google where supported.
- Tells the current time.
- Manual text command input.

## Important limits
- This is not an always-listening wake-word assistant.
- It does not have unrestricted control of Android or the lock screen.
- Roman Urdu recognition quality depends on the phone's installed speech service; some services may return Urdu script.
- AI internet chat is not connected in this starter.

## Build an APK
A computer is normally easiest. With Node.js and the Expo EAS CLI installed:

```bash
npm install
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

The EAS build service will provide an APK link when the cloud build completes. A native development build is required; Expo Go cannot load the speech-recognition native module.
