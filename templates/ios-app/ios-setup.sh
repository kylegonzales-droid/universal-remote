#!/bin/bash
# Runs on the macOS build machine after `npx cap add ios`: Face ID permission text, app name, export compliance.
set -euo pipefail
PLIST="ios/App/App/Info.plist"
PB=/usr/libexec/PlistBuddy
set_key() { "$PB" -c "Set :$1 $3" "$PLIST" 2>/dev/null || "$PB" -c "Add :$1 $2 $3" "$PLIST"; }
set_key NSFaceIDUsageDescription string "This app uses Face ID to unlock control of your computer."
set_key CFBundleDisplayName string "My Remote"
set_key ITSAppUsesNonExemptEncryption bool false
echo "Info.plist updated:"; "$PB" -c "Print :NSFaceIDUsageDescription" "$PLIST"
# Your app icon (assets/AppIcon-1024.png, 1024 x 1024): replace every image in the template's AppIcon set (a single 1024 px icon in Capacitor 8)
ICONSET="ios/App/App/Assets.xcassets/AppIcon.appiconset"
if [ -f assets/AppIcon-1024.png ]; then
  count=0; for f in "$ICONSET"/*.png; do [ -e "$f" ] || continue; cp assets/AppIcon-1024.png "$f"; count=$((count+1)); done
  echo "App icon replaced in $count file(s)"
else
  echo "No assets/AppIcon-1024.png: keeping the default icon"
fi
