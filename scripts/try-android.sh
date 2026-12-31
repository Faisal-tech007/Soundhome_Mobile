#!/usr/bin/env bash
# Installs an APK on the connected emulator, opens it, plays the first song and saves screenshots in ./screens.
set -euo pipefail
apk=$1
app=com.soundhome.app
mkdir -p screens

shot() { adb exec-out screencap -p > "screens/$1.png"; }
# Presses whatever has this label, once it is on the screen. It looks at accessibility labels.
press() {
  for _ in $(seq 1 30); do
    adb shell uiautomator dump /sdcard/ui.xml > /dev/null 2>&1 || true
    local box
    box=$(adb exec-out cat /sdcard/ui.xml | grep -oE "content-desc=\"$1[^\"]*\"[^>]*bounds=\"[^\"]*\"" | head -1 | grep -oE '[0-9]+' | tail -4 | tr '\n' ' ') || true
    if [ -n "$box" ]; then
      read -r x1 y1 x2 y2 <<< "$box"
      adb shell input tap $(((x1 + x2) / 2)) $(((y1 + y2) / 2))
      return
    fi
    sleep 2
  done
  echo "Could not find \"$1\""
  shot not-found
  echo '--- On the screen:'
  grep -oE '(text|content-desc|package)="[^"]+"' <<< "$(adb exec-out cat /sdcard/ui.xml)" | sort -u | head -60 || true
  adb shell dumpsys activity activities | grep -E 'mResumedActivity|ResumedActivity' || true
  echo "--- App process: $(adb shell pidof "$app" || echo none)"
  adb logcat -d -b crash | tail -80
  adb logcat -d | grep -E "ReactNative|SoLoader|libc  |ActivityManager.*$app|ExpoModules|$app.*(died|crash)" | tail -80 || true
  exit 1
}
playing() { adb shell dumpsys media_session | grep -A 30 "$app" | grep -qE 'state=(PLAYING|3)|state=PlaybackState \{state=(PLAYING|3)'; }

adb install -r "$apk"
adb logcat -c
adb shell am start -W -n "$app/.MainActivity"
# Playing a song needs an account. The sample data takes any email and password.
press 'Play Sunday Rice'
press 'Email'
adb shell input text 'tester@example.com'
adb shell input keyevent BACK
press 'Password'
adb shell input text 'password1'
adb shell input keyevent ENTER
sleep 3
press 'Play Sunday Rice'
sleep 6
shot playing
press 'Open player'
sleep 3
shot player
adb shell dumpsys media_session | grep -A 12 "$app" | head -30 || true
playing && echo 'Music is playing'
adb shell input keyevent HOME
sleep 8
playing && echo 'Music still plays in the background'
if adb logcat -d -s AndroidRuntime | grep -A 20 "$app"; then
  echo 'The app crashed'
  exit 1
fi
