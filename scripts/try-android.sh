#!/usr/bin/env bash
# Installs an APK on the connected emulator, opens it, plays the first song and saves screenshots in ./screens.
set -euo pipefail
apk=$1
app=com.soundhome.app
mkdir -p screens

shot() { adb exec-out screencap -p > "screens/$1.png"; }
# Presses whatever has this label, once it is on the screen. It looks at accessibility labels.
# Android can only list what is on the screen while nothing moves, so pause the music first.
press() {
  for _ in $(seq 1 30); do
    adb shell rm -f /sdcard/ui.xml
    adb shell uiautomator dump /sdcard/ui.xml > /dev/null 2>&1 || true
    local box
    box=$(adb shell cat /sdcard/ui.xml 2> /dev/null | grep -oE "content-desc=\"$1[^\"]*\"[^>]*bounds=\"[^\"]*\"" | head -1 | grep -oE '[0-9]+' | tail -4 | tr '\n' ' ') || true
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
  grep -oE '(text|content-desc|package)="[^"]+"' <<< "$(adb shell cat /sdcard/ui.xml 2> /dev/null)" | sort -u | head -60 || true
  adb shell dumpsys activity activities | grep -E 'mResumedActivity|ResumedActivity' || true
  echo "--- App process: $(adb shell pidof "$app" || echo none)"
  adb logcat -d -b crash | tail -80
  adb logcat -d | grep -E "ReactNative|SoLoader|ActivityManager.*$app" | tail -40 || true
  exit 1
}
# Waits until the phone's own media controls say the music is in this state: 3 is playing, 2 is paused.
expect_music() {
  for _ in $(seq 1 15); do
    if adb shell dumpsys media_session | grep -A 30 "$app" | grep -qE "state=PlaybackState \{state=([A-Z]+\()?$1"; then
      echo "OK: $2"
      return
    fi
    sleep 1
  done
  echo "Failed: $2"
  adb shell dumpsys media_session | grep -A 30 "$app" || true
  adb logcat -d | grep -iE 'ReactNativeJS|ExoPlayer|expo' | tail -40 || true
  exit 1
}

adb install -r "$apk"
adb logcat -c
adb shell am start -W -n "$app/.MainActivity"
# Playing a song needs an account. The sample data takes any email and password.
press 'Play Sunday Rice'
press 'Email'
adb shell input text 'tester@example.com'
press 'Password'
adb shell input text 'password1'
adb shell input keyevent ENTER
sleep 3
press 'Play Sunday Rice'
expect_music 3 'a song plays'
shot playing
adb shell input keyevent MEDIA_PAUSE
expect_music 2 'the phone media controls pause it'
press 'Open player'
sleep 2
shot player
press 'Play'
expect_music 3 'the player plays it again'
adb shell input keyevent HOME
sleep 8
expect_music 3 'it keeps playing in the background'
if adb logcat -d -b crash | grep "$app"; then
  adb logcat -d -b crash | tail -80
  echo 'The app crashed'
  exit 1
fi
