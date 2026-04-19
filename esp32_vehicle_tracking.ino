/*
 * ESP32 Vehicle Tracking System - WiFi + GPS Version
 * 
 * Hardware Connections:
 * - GPS NEO-6M: TX -> GPIO16 (RX2), RX -> GPIO17 (TX2), VCC -> 3.3V, GND -> GND
 * - Power: USB from Power Bank
 * 
 * Features:
 * - WiFi connectivity (no SIM module required)
 * - GPS location tracking
 * - Firebase Realtime Database integration
 * - Mock GPS mode for indoor testing
 * - Real-time location updates
 * - Driver configuration support
 */

#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include <TinyGPS++.h>
#include <HardwareSerial.h>

// Provide the token generation process info
#include "addons/TokenHelper.h"
// Provide the RTDB payload printing info
#include "addons/RTDBHelper.h"

// ==================== CONFIGURATION ====================

// WiFi Credentials
#define WIFI_SSID "YOUR_WIFI_NAME"          // <--- UPDATE THIS
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"  // <--- UPDATE THIS

// Firebase Configuration
#define API_KEY "AIzaSyAvHW7xUqkBkL7_2IyBmucdwl0anMYpRjE"  // <--- FIXED TYPO (added '7')
#define DATABASE_URL "https://gen-lang-client-0714024653-default-rtdb.asia-southeast1.firebasedatabase.app"

// Firebase Authentication
#define USER_EMAIL "hashim.bhagad24@sakec.ac.in"
#define USER_PASSWORD "esp32@123"

// Device Configuration
#define DEVICE_ID "esp32_bus_01"          // Unique ID for this bus
#define MOCK_GPS true                      // Set to false for real GPS outdoors

// GPS Pins
#define GPS_RX_PIN 16                     // ESP32 GPIO16 (RX2) -> GPS TX
#define GPS_TX_PIN 17                     // ESP32 GPIO17 (TX2) -> GPS RX

// Update interval (milliseconds)
#define UPDATE_INTERVAL 5000              // Send location every 5 seconds

// ==================== OBJECTS ====================

FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig firebaseConfig;

TinyGPSPlus gps;
HardwareSerial SerialGPS(2);              // UART2 for GPS

unsigned long sendDataPrevMillis = 0;
bool wifiConnected = false;
bool firebaseReady = false;

// Mock GPS simulation variables
double mockLat = 19.0760;                 // Starting position (Mumbai)
double mockLng = 72.8777;
double mockSpeed = 35.5;

// Bus configuration (will be set from Firebase)
String currentRouteId = "R-101";
String currentBusNumber = "MH-01-AX-1234";
String currentDriverId = "D-552";
bool isDriverLoggedIn = false;

// ==================== SETUP ====================

void setup() {
  // Initialize Serial Monitor
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n========================================");
  Serial.println("  ESP32 Vehicle Tracking System v2.0");
  Serial.println("  WiFi + GPS Mode (No SIM Required)");
  Serial.println("========================================\n");

  // Initialize GPS Serial
  SerialGPS.begin(9600, SERIAL_8N1, GPS_RX_PIN, GPS_TX_PIN);
  Serial.println("[GPS] GPS Serial initialized on pins RX=16, TX=17");

  if (MOCK_GPS) {
    Serial.println("[GPS] ⚠️  MOCK MODE ENABLED - Using simulated GPS data");
    Serial.printf("[GPS] Starting position: Lat=%f, Lng=%f\n", mockLat, mockLng);
  } else {
    Serial.println("[GPS] Waiting for real GPS fix (go outdoors)...");
  }

  // Connect to WiFi
  connectWiFi();

  // Configure Firebase
  setupFirebase();

  // Register device as active
  registerDevice();

  Serial.println("\n[SYSTEM] ✓ Initialization complete!");
  Serial.println("[SYSTEM] Starting location tracking...\n");
}

// ==================== MAIN LOOP ====================

void loop() {
  // Feed GPS data to parser
  while (SerialGPS.available() > 0) {
    gps.encode(SerialGPS.read());
  }

  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[WiFi] ⚠️  Connection lost! Reconnecting...");
    connectWiFi();
  }

  // Send location update at regular intervals
  if (Firebase.ready() && (millis() - sendDataPrevMillis >= UPDATE_INTERVAL)) {
    sendDataPrevMillis = millis();
    
    sendLocationUpdate();
    
    // Optionally check for config updates from web app
    // checkDeviceConfig();
  }

  delay(100); // Small delay to prevent watchdog issues
}

// ==================== WIFI FUNCTIONS ====================

void connectWiFi() {
  Serial.print("[WiFi] Connecting to: ");
  Serial.println(WIFI_SSID);
  
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    Serial.print(".");
    delay(500);
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n[WiFi] ✓ Connected!");
    Serial.print("[WiFi] IP Address: ");
    Serial.println(WiFi.localIP());
    wifiConnected = true;
  } else {
    Serial.println("\n[WiFi] ✗ Connection failed!");
    Serial.println("[WiFi] Please check SSID and password");
    wifiConnected = false;
  }
}

// ==================== FIREBASE FUNCTIONS ====================

void setupFirebase() {
  Serial.println("[Firebase] Configuring Firebase connection...");
  
  // Assign Firebase configuration
  firebaseConfig.api_key = API_KEY;
  firebaseConfig.database_url = DATABASE_URL;
  
  // Assign user credentials
  auth.user.email = USER_EMAIL;
  auth.user.password = USER_PASSWORD;
  
  // Assign callback for token generation
  firebaseConfig.token_status_callback = tokenStatusCallback;
  
  // Initialize Firebase
  Firebase.begin(&firebaseConfig, &auth);
  Firebase.reconnectWiFi(true);
  
  // Wait for Firebase to be ready
  int attempts = 0;
  while (!Firebase.ready() && attempts < 15) {
    Serial.print(".");
    delay(1000);
    attempts++;
  }
  
  if (Firebase.ready()) {
    Serial.println("\n[Firebase] ✓ Connected and authenticated!");
    firebaseReady = true;
  } else {
    Serial.println("\n[Firebase] ✗ Failed to connect");
    Serial.printf("[Firebase] Error: %s (Status: %d)\n", fbdo.errorReason().c_str(), fbdo.httpCode());
    firebaseReady = false;
  }
}

void registerDevice() {
  if (!Firebase.ready()) {
    Serial.println("[Firebase] Cannot register device - Firebase not ready");
    return;
  }
  
  Serial.println("[Firebase] Registering device configuration...");
  Serial.println("[Firebase] Registering/Updating device config...");
  
  FirebaseJson configJson;
  configJson.set("logged_in", true);
  configJson.set("route_id", currentRouteId);
  configJson.set("bus_number", currentBusNumber);
  configJson.set("driver_id", currentDriverId);
  configJson.set("device_id", DEVICE_ID);
  configJson.set("activated_at", String(millis()) + "ms_since_boot");
  configJson.set("status", "active");
  
  String configPath = String("devices/") + DEVICE_ID + "/config";
  
  if (Firebase.RTDB.setJSON(&fbdo, configPath.c_str(), &configJson)) {
    Serial.println("[Firebase] ✓ Device registered successfully!");
    Serial.printf("[Config] Route: %s, Bus: %s, Driver: %s\n", 
                  currentRouteId.c_str(), 
                  currentBusNumber.c_str(), 
                  currentDriverId.c_str());
    isDriverLoggedIn = true;
  } else {
    Serial.println("[Firebase] Error: " + fbdo.errorReason());
  }
}

// ==================== GPS & LOCATION FUNCTIONS ====================

void sendLocationUpdate() {
  double lat, lng, speed;
  int satellites = 0;
  bool hasValidLocation = false;

  // Get location data
  if (MOCK_GPS) {
    // Simulate movement (adjust increment for faster/slower movement)
    mockLat += 0.0002;  // Move ~22 meters north per update
    mockLng += 0.0001;  // Move ~11 meters east per update
    
    lat = mockLat;
    lng = mockLng;
    speed = mockSpeed;
    satellites = 8;     // Simulated satellite count
    hasValidLocation = true;
    
  } else {
    // Use real GPS data
    if (gps.location.isValid()) {
      lat = gps.location.lat();
      lng = gps.location.lng();
      speed = gps.speed.kmph();
      satellites = gps.satellites.value();
      hasValidLocation = true;
      
      // Print GPS status on first fix
      static bool firstFix = true;
      if (firstFix) {
        Serial.println("[GPS] ✓ GPS fix acquired!");
        Serial.printf("[GPS] Position: Lat=%f, Lng=%f\n", lat, lng);
        Serial.printf("[GPS] Satellites: %d\n", satellites);
        firstFix = false;
      }
    } else {
      Serial.println("[GPS] ⚠️  No valid GPS data yet...");
      Serial.printf("[GPS] Satellites visible: %d\n", gps.satellites.value());
      hasValidLocation = false;
    }
  }

  // Only send if we have valid location
  if (!hasValidLocation) {
    return;
  }

  // Create location data
  String statePath = String("devices/") + DEVICE_ID + "/state";
  
  FirebaseJson stateJson;
  stateJson.set("latitude", lat);
  stateJson.set("longitude", lng);
  stateJson.set("speed", speed);
  stateJson.set("satellites", satellites);
  stateJson.set("timestamp", getTimestamp());
  stateJson.set("route_id", currentRouteId);
  stateJson.set("bus_number", currentBusNumber);
  stateJson.set("status", "moving");
  
  // Optional: Add passenger count (random for demo)
  int passengerCount = random(5, 30);
  stateJson.set("passenger_count", passengerCount);

  // Send to Firebase
  Serial.println("\n========== LOCATION UPDATE ==========");
  Serial.printf("[Location] Lat: %f, Lng: %f\n", lat, lng);
  Serial.printf("[Location] Speed: %.2f km/h\n", speed);
  Serial.printf("[Location] Satellites: %d\n", satellites);
  Serial.printf("[Location] Passengers: %d\n", passengerCount);
  
  if (Firebase.RTDB.setJSON(&fbdo, statePath.c_str(), &stateJson)) {
    Serial.println("[Firebase] ✓ Location update sent!");
  } else {
    Serial.println("[Firebase] ✗ Update failed!");
    Serial.println("[Firebase] Error: " + fbdo.errorReason());
  }
  
  Serial.println("=====================================\n");
  
  // Also update the vehicles/{device_id} path for easy querying
  String vehiclePath = String("vehicles/") + DEVICE_ID;
  
  FirebaseJson vehicleJson;
  vehicleJson.set("latitude", lat);
  vehicleJson.set("longitude", lng);
  vehicleJson.set("speed", speed);
  vehicleJson.set("satellites", satellites);
  vehicleJson.set("timestamp", getTimestamp());
  vehicleJson.set("device_id", DEVICE_ID);
  vehicleJson.set("route_id", currentRouteId);
  vehicleJson.set("bus_number", currentBusNumber);
  vehicleJson.set("driver_id", currentDriverId);
  vehicleJson.set("status", "active");
  
  Firebase.RTDB.setJSON(&fbdo, vehiclePath.c_str(), &vehicleJson);
}

void checkDeviceConfig() {
  // This function checks if driver has updated config from web app
  String configPath = String("devices/") + DEVICE_ID + "/config";
  
  if (Firebase.RTDB.getJSON(&fbdo, configPath.c_str())) {
    FirebaseJson &json = fbdo.jsonObject();
    FirebaseJsonData result;
    
    // Check if logged_in status changed
    if (json.get(result, "logged_in")) {
      bool loggedIn = result.boolValue;
      if (loggedIn != isDriverLoggedIn) {
        isDriverLoggedIn = loggedIn;
        Serial.printf("[Config] Driver login status: %s\n", 
                      loggedIn ? "LOGGED IN" : "LOGGED OUT");
      }
    }
    
    // Check for route updates
    if (json.get(result, "route_id")) {
      String newRoute = result.stringValue;
      if (newRoute != currentRouteId) {
        currentRouteId = newRoute;
        Serial.println("[Config] Route updated to: " + currentRouteId);
      }
    }
    
    // Check for bus number updates
    if (json.get(result, "bus_number")) {
      String newBusNumber = result.stringValue;
      if (newBusNumber != currentBusNumber) {
        currentBusNumber = newBusNumber;
        Serial.println("[Config] Bus number updated to: " + currentBusNumber);
      }
    }
  }
}

// ==================== UTILITY FUNCTIONS ====================

unsigned long getTimestamp() {
  // Returns current time in milliseconds since boot as a number
  // RTDB typically expects numbers for unix timestamps
  return millis();
}

void displayGPSInfo() {
  // Detailed GPS debugging information
  Serial.println("\n========== GPS DEBUG INFO ==========");
  Serial.printf("Location Valid: %s\n", gps.location.isValid() ? "YES" : "NO");
  Serial.printf("Satellites: %d\n", gps.satellites.value());
  Serial.printf("HDOP: %d\n", gps.hdop.value());
  Serial.printf("Latitude: %f\n", gps.location.lat());
  Serial.printf("Longitude: %f\n", gps.location.lng());
  Serial.printf("Altitude: %f m\n", gps.altitude.meters());
  Serial.printf("Speed: %f km/h\n", gps.speed.kmph());
  Serial.printf("Course: %f degrees\n", gps.course.deg());
  
  if (gps.date.isValid() && gps.time.isValid()) {
    Serial.printf("Date: %02d/%02d/%04d\n", 
                  gps.date.day(), gps.date.month(), gps.date.year());
    Serial.printf("Time: %02d:%02d:%02d UTC\n", 
                  gps.time.hour(), gps.time.minute(), gps.time.second());
  }
  
  Serial.printf("Characters processed: %d\n", gps.charsProcessed());
  Serial.printf("Sentences with fix: %d\n", gps.sentencesWithFix());
  Serial.printf("Failed checksums: %d\n", gps.failedChecksum());
  Serial.println("====================================\n");
}
