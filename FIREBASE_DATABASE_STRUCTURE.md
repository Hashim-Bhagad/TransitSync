# Firebase Database Structure

This document defines the complete Firebase Realtime Database structure for the Vehicle Tracking System.

## 🗂️ Database Schema

```json
{
  "vehicles": {
    "BUS_001": {
      "latitude": 12.9716,
      "longitude": 77.5946,
      "speed": 45.5,
      "satellites": 8,
      "timestamp": 1708012345000,
      "device_id": "BUS_001",
      "route_id": "R1",
      "bus_number": "601",
      "status": "active",
      "driver_id": "DRV_001",
      "last_updated": "2024-02-15T10:30:00Z"
    },
    "BUS_002": {
      "latitude": 12.9800,
      "longitude": 77.6100,
      "speed": 30.2,
      "satellites": 9,
      "timestamp": 1708012350000,
      "device_id": "BUS_002",
      "route_id": "R2",
      "bus_number": "602",
      "status": "active",
      "driver_id": "DRV_002",
      "last_updated": "2024-02-15T10:35:00Z"
    }
  },
  
  "devices": {
    "BUS_001": {
      "config": {
        "logged_in": true,
        "route_id": "R1",
        "bus_number": "601",
        "driver_id": "DRV_001",
        "driver_name": "John Doe",
        "start_location": "Central Station",
        "end_location": "Airport Terminal",
        "activated_at": "2024-02-15T09:00:00Z"
      }
    }
  },
  
  "routes": {
    "R1": {
      "route_id": "R1",
      "name": "Route 1 - City Center to Airport",
      "bus_numbers": ["601", "605", "610"],
      "start_location": "Central Station",
      "end_location": "Airport Terminal",
      "distance_km": 25.5,
      "avg_duration_minutes": 45,
      "stops": {
        "S1": {
          "stop_id": "S1",
          "name": "Central Station",
          "latitude": 12.9716,
          "longitude": 77.5946,
          "order": 1,
          "distance_from_start_km": 0
        },
        "S2": {
          "stop_id": "S2",
          "name": "Market Square",
          "latitude": 12.9750,
          "longitude": 77.6000,
          "order": 2,
          "distance_from_start_km": 3.2
        },
        "S3": {
          "stop_id": "S3",
          "name": "Tech Park",
          "latitude": 12.9850,
          "longitude": 77.6150,
          "order": 3,
          "distance_from_start_km": 8.5
        },
        "S4": {
          "stop_id": "S4",
          "name": "University",
          "latitude": 12.9950,
          "longitude": 77.6300,
          "order": 4,
          "distance_from_start_km": 15.0
        },
        "S5": {
          "stop_id": "S5",
          "name": "Airport Terminal",
          "latitude": 13.0100,
          "longitude": 77.6500,
          "order": 5,
          "distance_from_start_km": 25.5
        }
      },
      "active": true
    },
    "R2": {
      "route_id": "R2",
      "name": "Route 2 - North Circuit",
      "bus_numbers": ["602", "607"],
      "start_location": "North Station",
      "end_location": "Shopping Mall",
      "distance_km": 18.0,
      "avg_duration_minutes": 35,
      "stops": {
        "S6": {
          "stop_id": "S6",
          "name": "North Station",
          "latitude": 13.0200,
          "longitude": 77.5800,
          "order": 1,
          "distance_from_start_km": 0
        },
        "S7": {
          "stop_id": "S7",
          "name": "Hospital",
          "latitude": 13.0150,
          "longitude": 77.5900,
          "order": 2,
          "distance_from_start_km": 5.0
        },
        "S8": {
          "stop_id": "S8",
          "name": "Shopping Mall",
          "latitude": 13.0100,
          "longitude": 77.6100,
          "order": 3,
          "distance_from_start_km": 18.0
        }
      },
      "active": true
    }
  },
  
  "drivers": {
    "DRV_001": {
      "driver_id": "DRV_001",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91-9876543210",
      "license_number": "DL1234567890",
      "active_device": "BUS_001",
      "status": "active",
      "created_at": "2024-01-01T00:00:00Z"
    }
  },
  
  "users": {
    "USER_001": {
      "user_id": "USER_001",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "phone": "+91-9876543211",
      "favorite_routes": ["R1", "R2"],
      "recent_searches": [
        {
          "from": "Central Station",
          "to": "Airport Terminal",
          "timestamp": "2024-02-15T09:00:00Z"
        }
      ],
      "created_at": "2024-01-15T00:00:00Z"
    }
  },
  
  "trip_history": {
    "TRIP_001": {
      "trip_id": "TRIP_001",
      "device_id": "BUS_001",
      "bus_number": "601",
      "route_id": "R1",
      "driver_id": "DRV_001",
      "start_time": "2024-02-15T09:00:00Z",
      "end_time": "2024-02-15T09:45:00Z",
      "start_location": {
        "lat": 12.9716,
        "lng": 77.5946,
        "name": "Central Station"
      },
      "end_location": {
        "lat": 13.0100,
        "lng": 77.6500,
        "name": "Airport Terminal"
      },
      "distance_km": 25.5,
      "duration_minutes": 45,
      "avg_speed_kmph": 34.0,
      "path": [
        {
          "lat": 12.9716,
          "lng": 77.5946,
          "timestamp": "2024-02-15T09:00:00Z"
        },
        {
          "lat": 12.9750,
          "lng": 77.6000,
          "timestamp": "2024-02-15T09:05:00Z"
        }
      ]
    }
  },
  
  "real_time_eta": {
    "BUS_001": {
      "S1": {
        "stop_id": "S1",
        "stop_name": "Central Station",
        "eta_minutes": 0,
        "distance_km": 0,
        "status": "departed"
      },
      "S2": {
        "stop_id": "S2",
        "stop_name": "Market Square",
        "eta_minutes": 5,
        "distance_km": 3.2,
        "status": "approaching"
      },
      "S3": {
        "stop_id": "S3",
        "stop_name": "Tech Park",
        "eta_minutes": 12,
        "distance_km": 8.5,
        "status": "pending"
      }
    }
  }
}
```

---

## 📱 API Endpoints for Web Application

### 1. Driver Dashboard

#### **Login Driver**
```http
PUT /devices/{device_id}/config.json?auth={auth_token}
```

**Request Body:**
```json
{
  "logged_in": true,
  "driver_id": "DRV_001",
  "driver_name": "John Doe",
  "route_id": "R1",
  "bus_number": "601",
  "start_location": "Central Station",
  "end_location": "Airport Terminal",
  "activated_at": "2024-02-15T09:00:00Z"
}
```

#### **Logout Driver**
```http
PUT /devices/{device_id}/config.json?auth={auth_token}
```

**Request Body:**
```json
{
  "logged_in": false,
  "driver_id": null,
  "deactivated_at": "2024-02-15T17:00:00Z"
}
```

#### **Get Driver Active Bus**
```http
GET /drivers/{driver_id}.json?auth={auth_token}
```

---

### 2. User Dashboard

#### **Search Routes**
```http
GET /routes.json?auth={auth_token}&orderBy="active"&equalTo=true
```

**Response:**
```json
{
  "R1": {
    "route_id": "R1",
    "name": "Route 1 - City Center to Airport",
    "stops": { ... }
  }
}
```

#### **Find Buses on Route**
```http
GET /vehicles.json?auth={auth_token}&orderBy="route_id"&equalTo="R1"
```

**Response:**
```json
{
  "BUS_001": {
    "latitude": 12.9716,
    "longitude": 77.5946,
    "bus_number": "601",
    "status": "active"
  }
}
```

#### **Get Real-Time Bus Location**
```http
GET /vehicles/{device_id}.json?auth={auth_token}
```

**WebSocket Listener (Real-time updates):**
```javascript
const vehicleRef = firebase.database().ref('vehicles/BUS_001');
vehicleRef.on('value', (snapshot) => {
  const data = snapshot.val();
  updateMapMarker(data.latitude, data.longitude);
});
```

#### **Calculate ETA**
```http
GET /real_time_eta/{device_id}/{stop_id}.json?auth={auth_token}
```

---

## 🔄 Real-Time Update Flow

### ESP32 → Firebase
```
Every 10 seconds:
PUT /vehicles/{device_id}.json
{
  "latitude": 12.9716,
  "longitude": 77.5946,
  "speed": 45.5,
  "timestamp": 1708012345000
}
```

### Web App → Firebase (Subscribe)
```javascript
// Listen for changes
firebase.database().ref('vehicles/BUS_001')
  .on('value', (snapshot) => {
    updateUI(snapshot.val());
  });
```

---

## 🗺️ Route Matching Algorithm (for Web App)

### Find Routes Between Two Stops

```javascript
function findRoutes(startStop, endStop) {
  const routes = [];
  
  firebase.database().ref('routes').once('value', (snapshot) => {
    snapshot.forEach((routeSnapshot) => {
      const route = routeSnapshot.val();
      const stops = Object.values(route.stops);
      
      const startIndex = stops.findIndex(s => s.name === startStop);
      const endIndex = stops.findIndex(s => s.name === endStop);
      
      // Direct route found
      if (startIndex !== -1 && endIndex !== -1 && startIndex < endIndex) {
        routes.push({
          type: 'direct',
          route_id: route.route_id,
          route_name: route.name,
          start_stop: stops[startIndex],
          end_stop: stops[endIndex],
          distance: stops[endIndex].distance_from_start_km - 
                   stops[startIndex].distance_from_start_km
        });
      }
    });
  });
  
  return routes;
}
```

### Find Buses Currently on Route

```javascript
function findActiveBuses(routeId) {
  return firebase.database()
    .ref('vehicles')
    .orderByChild('route_id')
    .equalTo(routeId)
    .once('value')
    .then(snapshot => {
      const buses = [];
      snapshot.forEach(bus => {
        buses.push(bus.val());
      });
      return buses;
    });
}
```

### Calculate ETA to Stop

```javascript
function calculateETA(busLocation, stopLocation, avgSpeed) {
  // Use Haversine formula for distance
  const distance = calculateDistance(
    busLocation.latitude, 
    busLocation.longitude,
    stopLocation.latitude,
    stopLocation.longitude
  );
  
  // ETA in minutes
  const eta = (distance / avgSpeed) * 60;
  
  return {
    distance_km: distance.toFixed(2),
    eta_minutes: Math.round(eta),
    eta_text: formatETA(eta)
  };
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
           Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
           Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}
```

---

## 🎨 Web Application Pages

### 1. Driver Dashboard (`/driver`)

**Features:**
- Login form (Driver ID, Device ID)
- Bus configuration form
  - Route selection dropdown
  - Bus number input
  - Start/End location selection
- "Start Trip" button → Updates Firebase config
- Current trip status display
- "End Trip" button → Logs out and saves trip history

**Firebase Operations:**
- `PUT /devices/{device_id}/config.json` - Save config
- `GET /drivers/{driver_id}.json` - Get driver info
- `POST /trip_history.json` - Save completed trip

---

### 2. User Dashboard (`/user`)

**Features:**
- Search form
  - "From" stop (autocomplete)
  - "To" stop (autocomplete)
  - Search button
- Route suggestions
  - Direct routes
  - Routes with transfers
- Live bus tracking map
  - Real-time bus markers
  - Route path overlay
  - User's selected stops highlighted
- ETA display for each bus
- Bus selection → Show detailed info
  - Current location
  - Next stops
  - Estimated arrival time

**Firebase Operations:**
- `GET /routes.json` - Load all routes
- `GET /vehicles.json?orderBy="route_id"` - Get buses on route
- `firebase.database().ref('vehicles/{id}').on('value')` - Real-time updates

---

## 🔐 Security Rules (Production)

```json
{
  "rules": {
    "vehicles": {
      ".read": true,
      "$vehicle_id": {
        ".write": "auth != null && auth.uid == $vehicle_id"
      }
    },
    "devices": {
      "$device_id": {
        "config": {
          ".read": "auth != null",
          ".write": "auth != null"
        }
      }
    },
    "routes": {
      ".read": true,
      ".write": "auth != null && root.child('admins').child(auth.uid).exists()"
    },
    "drivers": {
      ".read": "auth != null",
      "$driver_id": {
        ".write": "auth != null && auth.uid == $driver_id"
      }
    },
    "users": {
      "$user_id": {
        ".read": "auth != null && auth.uid == $user_id",
        ".write": "auth != null && auth.uid == $user_id"
      }
    },
    "real_time_eta": {
      ".read": true,
      ".write": "auth != null"
    }
  }
}
```

---

## 📊 Sample Data for Testing

Use this JSON to populate your Firebase database for testing:

```json
{
  "routes": {
    "R1": {
      "route_id": "R1",
      "name": "Central Station to Airport",
      "stops": {
        "S1": {
          "stop_id": "S1",
          "name": "Central Station",
          "latitude": 12.9716,
          "longitude": 77.5946,
          "order": 1
        },
        "S2": {
          "stop_id": "S2",
          "name": "Market Square",
          "latitude": 12.9750,
          "longitude": 77.6000,
          "order": 2
        }
      }
    }
  },
  "devices": {
    "BUS_001": {
      "config": {
        "logged_in": false
      }
    }
  }
}
```

Import this in Firebase Console → Realtime Database → Import JSON

---

This database structure supports all features for both driver and passenger dashboards!
