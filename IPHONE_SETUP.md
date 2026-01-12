# 📱 Quick iPhone Setup Guide

## One-Time Setup

### Step 1: Start the Server

```bash
npm run dev
```

### Step 2: Get Your Local IP

Run this script to find your computer's IP address:

```bash
./get-local-ip.sh
```

Or find it manually:
- **Mac:** System Preferences > Network
- **Windows:** Run `ipconfig` in Command Prompt
- **Linux:** Run `hostname -I`

Look for an address like `192.168.1.100` or `10.0.0.50`

### Step 3: Connect on iPhone

1. **Open Safari** on your iPhone 17 Pro Max
2. **Go to:** `http://YOUR_IP:5173`
   - Example: `http://192.168.1.100:5173`
3. **Wait** for the app to load

### Step 4: Install as App

1. Tap the **Share button** (square with arrow ⬆️) at the bottom
2. Scroll down and tap **"Add to Home Screen"**
3. Tap **"Add"**
4. Done! The app icon appears on your home screen

## Daily Use

Just tap the app icon on your home screen! The app works offline after the first load.

## Tips

- ✅ Both devices must be on the same WiFi
- ✅ Use Safari browser (not Chrome)
- ✅ Works in full-screen without browser UI
- ✅ All data is saved on your device
- ✅ Export data regularly as backup

## Troubleshooting

**Can't connect?**
- Check WiFi: Both on same network?
- Check firewall: Port 5173 blocked?
- Restart server: `npm run dev`

**App won't install?**
- Using Safari? (Required for PWA)
- Not in Private Browsing?
- Try clearing Safari cache

**Data disappeared?**
- Don't clear Safari data
- Use export feature for backups
- Check if in Low Power Mode

## Need Help?

See the full README.md for detailed instructions and cloud deployment options.
