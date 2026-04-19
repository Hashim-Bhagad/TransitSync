# ESP32 Vehicle Tracking System - Setup Guide

## 📚 Required Arduino Libraries

Install these libraries via Arduino IDE Library Manager (Sketch → Include Library → Manage Libraries):

### 1. TinyGPSPlus
- **Author:** Mikal Hart
- **Version:** 1.0.2 or higher
- **Purpose:** Parse GPS NMEA data from NEO-6M module
- **Installation:** Search "TinyGPSPlus" in Library Manager

### 2. ArduinoJson
- **Author:** Benoit Blanchon
- **Version:** 6.x or higher
- **Purpose:** Create JSON payloads for Firebase
- **Installation:** Search "ArduinoJson" in Library Manager

### 3. ESP32 Board Support
- **Installation:**
  1. Open Arduino IDE
  2. Go to File → Preferences
  3. Add this URL to "Additional Board Manager URLs":
     ```
     https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
     ```
  4. Go to Tools → Board → Boards Manager
  5. Search "ESP32" and install "esp32 by Espressif Systems"

---

## 🔧 Hardware Setup

### Circuit Connections (As per your diagram):

```
Power Bank (5V/2A)
    │
    ├─→ USB Cable → ESP32 (5V power)
    └─→ Buck Converter (LM2596) → 5V/2A for SIM Module

ESP32 Connections:
┌─────────────────┬──────────────┬─────────────┐
│ Component       │ Module Pin   │ ESP32 Pin   │
├─────────────────┼──────────────┼─────────────┤
│ GPS NEO-6M      │ VCC          │ 3.3V        │
│                 │ GND          │ GND         │
│                 │ TX           │ GPIO 16     │
│                 │ RX           │ GPIO 17     │
├─────────────────┼──────────────┼─────────────┤
│ SIM800L         │ VCC          │ 5V*         │
│                 │ GND          │ GND         │
│                 │ TX           │ GPIO 27     │
│                 │ RX           │ GPIO 26     │
└─────────────────┴──────────────┴─────────────┘

* SIM Module VCC: Connect to Buck Converter output (5V/2A)
  DO NOT power from ESP32 - insufficient current!
```

### Jumper Wire Requirements:
- **8x Male-to-Female** wires (20cm recommended)
  - 4 for GPS module
  - 4 for SIM module

---

## 📱 SIM Card Setup

### Before inserting SIM card:

1. **Activate Data Plan:**
   - Ensure your SIM has an active mobile data plan
   - Minimum 1GB/month recommended

2. **Disable PIN Lock:**
   - Insert SIM in phone
   - Go to Settings → SIM Card → Disable PIN lock
   - This allows ESP32 to use SIM without PIN entry

3. **Test Data Connection:**
   - Browse internet on phone to confirm data works
   - Note your carrier (Airtel/Jio/Vi) for APN settings

4. **Insert in SIM Module:**
   - Power off ESP32
   - Insert SIM card in SIM800L module
   - Power on ESP32

---

## 🔥 Firebase Setup

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name (e.g., "bus-tracking")
4. Disable Google Analytics (optional)
5. Click "Create Project"

### Step 2: Create Realtime Database

1. In Firebase Console, click "Realtime Database"
2. Click "Create Database"
3. Select location (choose closest to India)
4. Start in **Test Mode** (for development)
5. Click "Enable"

### Step 3: Get Database URL

1. In Realtime Database, find your URL:
   ```
   https://your-project-id.firebaseio.com/
   ```
2. Copy `your-project-id.firebaseio.com` → use in `config.h`

### Step 4: Get Database Secret (for ESP32)

1. Go to Project Settings (gear icon)
2. Click "Service Accounts" tab
3. Click "Database Secrets"
4. Copy the secret key → use in `config.h`

### Step 5: Set Database Rules (for testing)

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

⚠️ **Warning:** These rules allow anyone to read/write. Change before production!

**Production rules example:**
```json
{
  "rules": {
    "vehicles": {
      ".read": true,
      "$vehicle_id": {
        ".write": "auth != null"
      }
    },
    "devices": {
      "$device_id": {
        "config": {
          ".read": "auth != null",
          ".write": "auth != null"
        }
      }
    }
  }
}
```

---

## 💻 Code Installation

### Step 1: Download Files

1. Download all files:
   - `esp32_vehicle_tracking.ino` (main code)
   - `config.h` (configuration)

### Step 2: Configure Settings

1. Open `config.h`
2. Update these values:

```cpp
// Firebase
#define FIREBASE_HOST "your-project-id.firebaseio.com"
#define FIREBASE_AUTH "your-database-secret-key"

// SIM Card APN (uncomment your carrier)
#define APN APN_AIRTEL      // For Airtel
// #define APN APN_JIO      // For Jio
// #define APN APN_VI       // For Vi/Vodafone

// Device ID (unique for each bus)
#define DEFAULT_DEVICE_ID "BUS_001"
```

### Step 3: Upload Code

1. Open `esp32_vehicle_tracking.ino` in Arduino IDE
2. Connect ESP32 via USB
3. Select:
   - **Board:** "ESP32 Dev Module"
   - **Port:** (your ESP32 port)
4. Click **Upload** (→ button)

---

## 🧪 Testing

### Step 1: Serial Monitor Test

1. Open Serial Monitor (Tools → Serial Monitor)
2. Set baud rate to **115200**
3. You should see:

```
=================================
ESP32 Vehicle Tracking System
=================================

[GPS] Initializing GPS Module...
[SIM] Initializing SIM Module...
[SIM] Sending AT commands...
[SIM TX] AT
[SIM RX] OK
[SIM] SIM Module Ready!
[GPRS] Connecting to GPRS...
[GPRS] GPRS Connected!
[SYSTEM] Initialization Complete!
```

### Step 2: GPS Fix Test

- Move device near window or outdoors
- Wait 1-2 minutes for GPS fix
- You should see:

```
[GPS] GPS Fix Acquired!
[GPS] Latitude: 12.971600
[GPS] Longitude: 77.594600
```

### Step 3: Firebase Data Test

1. Go to Firebase Console → Realtime Database
2. You should see data appearing:

```json
{
  "vehicles": {
    "BUS_001": {
      "latitude": 12.9716,
      "longitude": 77.5946,
      "speed": 0,
      "timestamp": 1234567890
    }
  }
}
```

---

## 🐛 Troubleshooting

### GPS Not Getting Fix

**Problem:** No GPS coordinates after 5 minutes

**Solutions:**
1. Move outdoors with clear sky view
2. Wait longer (first fix can take 5-10 minutes)
3. Check wiring:
   ```
   GPS TX → ESP32 GPIO 16
   GPS RX → ESP32 GPIO 17
   ```
4. Verify GPS module LED is blinking

### SIM Module Not Responding

**Problem:** Serial monitor shows "AT timeout" or no response

**Solutions:**
1. Check SIM card is inserted correctly
2. Verify SIM card has data plan and PIN is disabled
3. Check power supply - SIM needs 2A during transmission
4. Verify wiring:
   ```
   SIM TX → ESP32 GPIO 27
   SIM RX → ESP32 GPIO 26
   ```
5. Try different APN settings in `config.h`

### GPRS Connection Failed

**Problem:** "GPRS not connected" error

**Solutions:**
1. Check APN settings match your carrier
2. Verify SIM has mobile data enabled
3. Check signal strength: Should see `+CSQ: 15-31`
4. Wait longer - connection can take 30-60 seconds

### Data Not Appearing in Firebase

**Problem:** GPS works but no data in Firebase

**Solutions:**
1. Verify Firebase URL in `config.h` is correct
2. Check database rules allow write access
3. Confirm database secret key is valid
4. Check GPRS is connected (Serial Monitor)
5. Test Firebase URL in browser to confirm it's accessible

### ESP32 Keeps Resetting

**Problem:** Device continuously reboots

**Solutions:**
1. SIM module drawing too much current
2. Use separate 5V/2A power supply for SIM module
3. Add 1000µF capacitor across SIM power pins
4. Check USB cable and power bank capacity

---

## 📊 Expected Data Flow

```
GPS Module
    ↓
  (Every 1 second)
    ↓
ESP32 reads & processes
    ↓
  (Every 10 seconds)
    ↓
SIM Module sends via GPRS
    ↓
Firebase Realtime Database
    ↓
Web Application (Real-time updates)
    ↓
User sees live location
```

---

## 🔐 Security Notes

1. **Change Firebase Rules** before production deployment
2. **Never commit** `config.h` with real credentials to GitHub
3. **Use environment variables** for sensitive data in production
4. **Enable authentication** for Firebase write operations
5. **Rotate database secrets** periodically

---

## 📞 Support

If you encounter issues:

1. Check Serial Monitor output for error messages
2. Verify all hardware connections match circuit diagram
3. Ensure all libraries are installed correctly
4. Test each component individually (GPS, SIM, Firebase)
5. Check Firebase Console for incoming data

---

## 🚀 Next Steps

After successful testing:

1. Set up driver dashboard (web app)
2. Configure routes and bus stops in Firebase
3. Build passenger web application
4. Test with multiple devices
5. Deploy in actual vehicle with proper mounting

Good luck with your project! 🎉
