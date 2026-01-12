#!/bin/bash

# Script to get local IP address for accessing the app on mobile devices

echo "🔍 Finding your local IP address..."
echo ""

if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -n 1)
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    IP=$(hostname -I | awk '{print $1}')
else
    # Fallback
    IP=$(ip addr show | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | cut -d/ -f1 | head -n 1)
fi

if [ -z "$IP" ]; then
    echo "❌ Could not determine local IP address"
    echo ""
    echo "Please find it manually:"
    echo "  macOS: System Preferences > Network"
    echo "  Linux: run 'ip addr show'"
    exit 1
fi

echo "✅ Your local IP address: $IP"
echo ""
echo "📱 Access the app on your iPhone:"
echo "   http://$IP:5173"
echo ""
echo "📋 Steps to install on iPhone:"
echo "   1. Open Safari on your iPhone"
echo "   2. Go to: http://$IP:5173"
echo "   3. Tap the Share button"
echo "   4. Tap 'Add to Home Screen'"
echo "   5. Tap 'Add'"
echo ""
echo "🚀 Make sure both devices are on the same WiFi network!"
