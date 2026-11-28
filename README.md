# react-native-geo-trace

[![npm version](https://img.shields.io/npm/v/react-native-geo-trace.svg)](https://www.npmjs.com/package/react-native-geo-trace)
[![License: Commercial](https://img.shields.io/badge/License-Commercial-blue.svg)](./LICENSE)
[![Platforms](https://img.shields.io/badge/platforms-Android%20%7C%20iOS-brightgreen.svg)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue.svg)]()
[![Expo](https://img.shields.io/badge/Expo-Coming%20Soon-lightgrey.svg)]()

> **Enterprise-grade, battery-conscious background geolocation, geofencing, and motion detection engine for React Native** with unified cross-platform performance across **Android** and **Apple iOS**.

`react-native-geo-trace` is designed for mission-critical applications that require continuous background tracking (fleet management, delivery logistics, mileage logging, lone worker safety, field workforce monitoring) without draining the device battery or dropping coordinates during network outages.

---

## ⚡ Key Highlights

- 🔋 **Ultra-Low Battery Drain**: Intelligent motion state machine powers down high-drain GPS hardware when the device is resting, sleeping behind low-power circular geofences.
- 🛰️ **Anti-Drift Odometer & Kalman Smoother**: Recursive discrete Kalman filter eliminates urban multipath and stationary GPS drift; stationary anchor locks odometer to zero while resting.
- 📴 **Resilient Offline SQLite Storage**: Local database with atomic batch locking ensures coordinates are never dropped during network outages or device restarts.
- 📡 **Background HTTP Sync**: Configurable batch uploads with custom headers, query params, HTTP method (`POST`/`PUT`), and background task protection.
- ⭕ **Circular Geofencing with Dwell Detection**: Monitored circular geofence zones with `ENTER`, `EXIT`, and `DWELL` triggers.
- ⚡ **Multi-OEM Battery Optimization (`deviceSettings`)**: Deep-links to help users whitelist your app on Xiaomi (HyperOS/MIUI), Samsung (OneUI), Oppo/Realme (ColorOS), Vivo (FuntouchOS/OriginOS), OnePlus (OxygenOS), Huawei (EMUI), and Asus.
- 💀 **Android Headless Task Execution**: Seamlessly processes location, motion, geofence, and provider events via React Native Headless JS even when the app is terminated.
- 🍎 **Full iOS Modern Background Compliance**: Supports `showsBackgroundLocationIndicator` and embedded `PrivacyInfo.xcprivacy`.
- 🔐 **Commercial Licensing**: Fast, zero-dependency on-device license verification bound to your production app identity.

---

## 📋 Requirements

* **React Native CLI** project (bare iOS & Android)
* **iOS:** iOS `15.0+` (Xcode / CocoaPods)
* **Android:** `minSdkVersion 24+` (Android 7.0+), `compileSdkVersion 34+`, Google Play Services Location

> ℹ️ **Expo Support (Coming Soon):** Currently, this SDK supports **React Native CLI** (bare iOS & Android projects). Official **Expo Config Plugin / Expo support is coming soon**.

---

## 🔑 Commercial Licensing & Evaluation

`react-native-geo-trace` uses a developer-friendly commercial licensing model.

### 🧪 Free Evaluation Mode (Development & Testing)
* **No License Key Required in Development**: The SDK is completely **free in Dev / Debug mode** and automatically operates in **Evaluation Mode** when running on:
  - iOS Simulator
  - Android Emulator
  - Debug / Development builds
* In Evaluation Mode, tracking, sync, geofencing, and battery features are active for local development and QA testing (see the [Testing & Route Simulation Guide](#-testing--route-simulation-guide) below).

### 🏢 Production & Release Trial Licenses
For **Release / Production builds** tested on real physical devices or published to Google Play / Apple App Store, a valid commercial or trial license key bound to your Application Bundle Identifier / Package Name is required.

* **Request a Release Trial Key or Purchase a Commercial License**:
  Contact **`info@izonnet.com`** with your **iOS Bundle ID** and **Android Package Name** (plus release SHA-256 signing certificate fingerprint for Android) to obtain a **trial license key for Release testing** or a commercial production key.

---

## 📦 Installation

```bash
npm install react-native-geo-trace
# or using yarn
yarn add react-native-geo-trace
```

---

## ⚙️ Platform Setup & License Configuration

> ⚠️ **Single Source Rule (Use One License Configuration Method Only):** Configure your commercial license key using **either** native declarative files (`Info.plist` on iOS + `AndroidManifest.xml` on Android — recommended) **or** programmatically via `PathTracker.ready({ license })` in JavaScript. **Do not set different or conflicting keys in both places:**
> - A non-empty `license` passed to `PathTracker.ready()` / `setConfig()` overrides `Info.plist` and `AndroidManifest.xml`, and if that JS key fails verification, the SDK will **not** fall back to native config files.
> - When a programmatic JS key succeeds, it is cached in persistent on-device storage and continues to take priority over native config files across launches until app data is cleared or reinstalled.

### 🍎 iOS Setup

#### 1. Install CocoaPods Dependencies
```bash
cd ios && pod install
```

#### 2. Configure License Key & Permissions in `Info.plist`
Open `ios/<YourAppName>/Info.plist` and add your **GeoTrace License Key** along with the background modes and permission descriptions:

```xml
<!-- 🔑 GeoTrace Commercial License Key (Contact info@izonnet.com to obtain your license key) -->
<key>GeoTraceLicenseKey</key>
<string>YOUR_IOS_LICENSE_KEY_HERE</string>

<!-- Background Modes -->
<key>UIBackgroundModes</key>
<array>
    <string>location</string>
    <string>fetch</string>
</array>

<!-- Location Permissions (iOS 11+) -->
<key>NSLocationWhenInUseUsageDescription</key>
<string>We need your location while using the app to track your route in real time.</string>

<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
<string>We require background location access to accurately track your route and mileage even when the screen is locked.</string>

<key>NSLocationAlwaysUsageDescription</key>
<string>We require background location access to accurately track your route and mileage even when the screen is locked.</string>

<!-- Motion Sensor Activity Recognition (CoreMotion) -->
<key>NSMotionUsageDescription</key>
<string>We use motion sensors to detect walking, driving, and stationary states to optimize battery life.</string>
```

> **Note for App Store Review**: Apple requires a clear explanation of why background location is necessary for your app's core functionality.

---

### 🤖 Android Setup

#### 1. Configure License Key in `AndroidManifest.xml`
Open `android/app/src/main/AndroidManifest.xml` and insert the `<meta-data>` tag inside the `<application>` element:

```xml
<application ...>
    <!-- 🔑 GeoTrace Commercial License Key (Contact info@izonnet.com to obtain your license key) -->
    <meta-data
        android:name="com.geotrace.tracker.license"
        android:value="YOUR_ANDROID_LICENSE_KEY_HERE" />

    <!-- Rest of your application components -->
</application>
```

#### 2. Permissions (Automatic Merger)
`react-native-geo-trace` automatically merges all required permissions via Android Manifest Merger:
- `ACCESS_FINE_LOCATION`
- `ACCESS_COARSE_LOCATION`
- `ACCESS_BACKGROUND_LOCATION`
- `FOREGROUND_SERVICE`
- `FOREGROUND_SERVICE_LOCATION` (Android 14+)
- `POST_NOTIFICATIONS` (Android 13+)
- `ACTIVITY_RECOGNITION`
- `RECEIVE_BOOT_COMPLETED`
- `WAKE_LOCK`

#### 3. Android Headless Task (For tracking when app is killed)
To handle background events when the user swipes away your app from recent apps (with `stopOnTerminate: false`), register the headless task in your root `index.js`:

```javascript
// index.js
import { AppRegistry } from 'react-native';
import App from './App';

// Register headless background task
AppRegistry.registerHeadlessTask('PathTrackingHeadlessTask', () => async (taskData) => {
  const { event } = taskData;

  if (event === 'location') {
    // Location fields are at the root of taskData
    console.log('[Headless] Location fix:', taskData.coords.latitude, taskData.coords.longitude);
  } else if (event === 'motionchange') {
    console.log('[Headless] Motion:', taskData.isMoving ? 'Moving' : 'Stationary', taskData.location);
  } else if (event === 'geofence') {
    console.log('[Headless] Geofence:', taskData.identifier, taskData.action, taskData.location);
  } else if (event === 'providerchange') {
    console.log('[Headless] GPS enabled:', taskData.enabled, 'gps:', taskData.gps);
  }
});

AppRegistry.registerComponent('YourAppName', () => App);
```

---

## 🚀 Quick Start (5-Minute Integration)

```typescript
import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import PathTracker, {
  LocationPoint,
  MotionChangeEvent,
  ProviderChangeEvent,
  LicenseStatus,
} from 'react-native-geo-trace';

export default function TrackingScreen() {
  const [licenseInfo, setLicenseInfo] = useState<LicenseStatus | null>(null);

  useEffect(() => {
    // 1. Configure and initialize the engine
    const initTracker = async () => {
      // Request location & motion permissions (prompts Android 11+ rationale if configured)
      await PathTracker.requestPermission();

      const state = await PathTracker.ready({
        // Optional dynamic license (use ONLY if not configured in Info.plist / AndroidManifest.xml)
        // license: 'YOUR_COMMERCIAL_LICENSE_KEY',

        // Location Settings
        desiredAccuracy: 'HIGH',       // 'HIGH' | 'MEDIUM' | 'LOW'
        distanceFilter: 10,            // Capture point every 10 meters moved
        stationaryRadius: 150,         // 150m sleep geofence radius
        stopTimeout: 5,                // Transition to stationary after 5 min still
        stopOnTerminate: false,        // Keep tracking after app is terminated
        startOnBoot: true,             // Resume after device reboot (Android)

        // HTTP Sync Engine
        url: 'https://api.yourdomain.com/v1/locations',
        headers: {
          'Authorization': 'Bearer YOUR_AUTH_TOKEN',
          'Content-Type': 'application/json',
        },
        autoSync: true,                // Automatically upload batches
        autoSyncThreshold: 5,          // Trigger upload after 5 points accumulated
        batchSize: 50,                 // Maximum 50 points per POST request

        // Android Foreground Service Notification
        notificationTitle: 'GeoTrace Active',
        notificationText: 'Tracking location in background',

        debug: false,
      });

      console.log('GeoTrace initialized, enabled:', state.enabled);

      // Check license status
      const status = await PathTracker.getLicenseStatus();
      setLicenseInfo(status);
      console.log(`License Status: ${status.status} (Valid: ${status.isValid}, Tier: ${status.tier})`);
    };

    initTracker();

    // 2. Subscribe to location updates
    const locationSub = PathTracker.onLocation((location: LocationPoint) => {
      console.log('📍 New Location Fix:');
      console.log(`   Lat/Lng: ${location.coords.latitude}, ${location.coords.longitude}`);
      console.log(`   Accuracy: ±${location.coords.accuracy}m | Speed: ${location.coords.speed} m/s`);
      console.log(`   Odometer: ${location.odometer}m`);
      console.log(`   Activity: ${location.activity.type} (${location.activity.confidence}%)`);
    });

    // 3. Subscribe to motion state changes (Moving ⇄ Stationary Sleep)
    const motionSub = PathTracker.onMotionChange((event: MotionChangeEvent) => {
      console.log('🏃 Motion state changed:', event.isMoving ? 'ACTIVE (Moving)' : 'RESTING (Sleep)');
    });

    // 4. Subscribe to geofence transitions
    const geofenceSub = PathTracker.onGeofence((event) => {
      console.log(`⭕ Geofence ${event.identifier} action: ${event.action}`);
    });

    // 5. Subscribe to GPS / Provider toggles
    const providerSub = PathTracker.onProviderChange((event: ProviderChangeEvent) => {
      if (!event.enabled || !event.gps) {
        console.warn('⚠️ GPS or Location permission disabled');
      }
    });

    // 6. Clean up listeners on unmount
    return () => {
      locationSub.remove();
      motionSub.remove();
      geofenceSub.remove();
      providerSub.remove();
    };
  }, []);

  const handleStart = async () => {
    try {
      await PathTracker.start();
      console.log('Tracking started!');
    } catch (error) {
      // Note: Rejects with LOCATION_SERVICES_DISABLED if GPS is off & user cancels prompt,
      // or LICENSE_VALIDATION_FAILURE if production license is missing/invalid.
      console.error('Failed to start tracking:', error);
    }
  };

  const handleStop = async () => {
    await PathTracker.stop();
    console.log('Tracking stopped!');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>GeoTrace Tracking</Text>
      {licenseInfo && (
        <Text style={styles.subtitle}>
          License: {licenseInfo.isValid ? `Active (${licenseInfo.tier})` : 'Evaluation / Inactive'}
        </Text>
      )}
      <Button title="Start Tracking" onPress={handleStart} />
      <Button title="Stop Tracking" onPress={handleStop} color="#d9534f" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  title: { fontSize: 20, fontWeight: 'bold' },
  subtitle: { fontSize: 14, color: '#666' },
});
```

---

## 🛠️ Configuration Reference (`TrackerConfig`)

Pass this configuration object to `PathTracker.ready(config)` or `PathTracker.setConfig(config)`:

| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| **`license`** | `string` | `undefined` | Commercial license key string (use **only if not configured** in `Info.plist`/`AndroidManifest.xml`). |
| **`desiredAccuracy`** | `'HIGH'` \| `'MEDIUM'` \| `'LOW'` | `'HIGH'` | GPS precision preset. `'HIGH'` uses GNSS satellites for maximum accuracy. |
| **`distanceFilter`** | `number` | `10` | Minimum horizontal distance (meters) before recording a new point. |
| **`stationaryRadius`** | `number` | `150` | Circular stationary sleep geofence radius (meters) when device rests. |
| **`stopTimeout`** | `number` | `5` | Inactivity window (minutes) before transitioning from `MOVING` to `STATIONARY`. |
| **`disableElasticity`** | `boolean` | `false` | Disables speed-based dynamic distance filter scaling. |
| **`elasticityMultiplier`** | `number` | `1.0` | Scaling multiplier applied to speed elasticity when `disableElasticity: false`. |
| **`stopOnTerminate`** | `boolean` | `true` (iOS) / `false` (Android) | Set `false` to continue tracking after the app is terminated. |
| **`startOnBoot`** | `boolean` | `false` (iOS) / `true` (Android) | Automatically resume tracking after device reboot (Android). |
| **`preventSuspend`** | `boolean` | `false` | **(iOS only)** Prevents iOS from suspending the app while stationary. |
| **`heartbeatInterval`** | `number` | `60` | **(iOS only)** Interval in seconds for background heartbeat checks. |
| **`showsBackgroundLocationIndicator`** | `boolean` | `true` | **(iOS only)** Controls the blue status bar / Dynamic Island background indicator. |
| **`url`** | `string` | `undefined` | Remote HTTP endpoint URL for uploading location batches. |
| **`method`** | `'POST'` \| `'PUT'` | `'POST'` | HTTP request method used for syncing locations. |
| **`httpRootProperty`** | `string` | `undefined` (iOS) / `'location'` (Android) | JSON root key wrapping uploaded locations payload (e.g. `'locations'`). Pass `'.'` on Android to omit the wrapper key and send raw JSON. |
| **`headers`** | `Record<string, string>` | `{}` | Custom HTTP headers attached to every sync request (e.g. `Authorization`). |
| **`params`** | `Record<string, string>` | `{}` | Static key-value metadata merged into sync request JSON body. |
| **`autoSync`** | `boolean` | `true` | Automatically uploads queued records when network is available. |
| **`autoSyncThreshold`** | `number` | `1` (iOS) / `0` (Android) | Minimum pending records in SQLite before autoSync triggers an upload. |
| **`batchSync`** | `boolean` | `true` | Sends an array batch (`true`) or single record per request (`false`). |
| **`batchSize`** / **`maxBatchSize`** | `number` | `50` | Maximum number of location records per HTTP upload batch. |
| **`maxRecordsToPersist`** | `number` | `10000` | Maximum records kept in local SQLite before oldest records are pruned. |
| **`maxDaysToPersist`** | `number` | `3` | Maximum age (days) of offline records retained in SQLite. |
| **`httpTimeout`** | `number` | `60000` | HTTP request timeout in milliseconds. |
| **`notificationTitle`** | `string` | `'GeoTrace Engine'` | Persistent Android foreground service notification title. |
| **`notificationText`** | `string` | `'Location tracking active'` | Persistent Android foreground service notification body text. |
| **`locationAuthorizationRequest`** | `'Always'` \| `'WhenInUse'` \| `'Any'` | `'Always'` | Desired location authorization level requested from user. |
| **`disableLocationAuthorizationAlert`** | `boolean` | `false` | Suppresses automatic Google Play Services GPS resolution dialogs (Android) and Settings alerts (iOS) on `start()` / `requestPermission()`. When `true` and GPS is off, `start()` rejects immediately with `LOCATION_SERVICES_DISABLED`. |
| **`disableMotionActivityUpdates`** | `boolean` | `false` | Disables hardware accelerometer/activity recognition updates. |
| **`backgroundPermissionRationale`** | `{ title?, message?, positiveAction?, negativeAction? }` | Default copy | Custom Android 11+ rationale dialog shown before background location prompt (Google Play compliant; supports `{applicationName}` & `{backgroundPermissionOptionLabel}`). |
| **`debug`** | `boolean` | `false` | Enables verbose native logs (set `false` in production). |

---

## 📡 API Reference

### Core Lifecycle Methods

#### `PathTracker.ready(config?: TrackerConfig): Promise<TrackerState>`
Initializes the engine, applies configuration settings, and restores previous state. Safe to call on every app launch.

#### `PathTracker.start(): Promise<TrackerState>`
Starts continuous background location and motion tracking. Requests permissions if missing, verifies device GPS availability (automatically showing the system location dialog when GPS is off unless `disableLocationAuthorizationAlert: true`), and launches native background services. Rejects with `LOCATION_SERVICES_DISABLED` if GPS remains disabled, `PERMISSION_DENIED` if denied, or `LICENSE_VALIDATION_FAILURE` if a production license is invalid/missing.

#### `PathTracker.stop(): Promise<TrackerState>`
Stops continuous tracking, removes foreground notifications, and releases sensor locks.

#### `PathTracker.setConfig(config: TrackerConfig): Promise<TrackerState>`
Updates engine configuration dynamically at runtime without stopping active tracking.

#### `PathTracker.changePace(isMoving: boolean): Promise<TrackerState>`
Manually switches the engine between **Moving** (`true`) and **Stationary/Sleep** (`false`).

#### `PathTracker.getState(): Promise<TrackerState>`
Returns the current runtime state (`enabled`, `isMoving`, `odometer`, `trackingMode`, `pendingSyncCount`, `licenseStatus`).

#### `PathTracker.getCurrentPosition(options?: CurrentPositionOptions): Promise<LocationPoint>`
Requests a single high-accuracy GPS snapshot (or returns cached telemetry within `options.maximumAge` matching optional `options.desiredAccuracy` in meters). Supports `options.persist` (default `true`) and optional `options.extras`. Fails fast with `LOCATION_SERVICES_DISABLED` if device GPS is off and no qualifying cached fix exists.

#### `PathTracker.getLicenseStatus(): Promise<LicenseStatus>`
Queries the current license status:
```typescript
interface LicenseStatus {
  isValid: boolean;
  status: 'ACTIVE' | 'EXPIRED' | 'NOT_YET_VALID' | 'PLATFORM_MISMATCH' | 'APP_ID_MISMATCH' | 'CERT_MISMATCH' | 'VERSION_EXCEEDED' | 'INVALID_SIGNATURE' | 'MALFORMED' | 'MISSING';
  appId?: string;
  customer?: string;
  order?: string;
  tier?: 'eval' | 'standard' | 'pro' | 'enterprise' | 'none';
  entitlements?: string[];
  maxBuildStamp?: number;
  exp?: number;
  errorMessage?: string;
}
```

---

### Permissions & System Hardware State

#### `PathTracker.requestPermission(permission?: 'location' | 'motion'): Promise<number>`
Requests runtime location or motion permissions and resolves with `AuthorizationStatus`:
* `0`: `AUTHORIZATION_STATUS_NOT_DETERMINED`
* `1`: `AUTHORIZATION_STATUS_RESTRICTED`
* `2`: `AUTHORIZATION_STATUS_DENIED`
* `3`: `AUTHORIZATION_STATUS_ALWAYS`
* `4`: `AUTHORIZATION_STATUS_WHEN_IN_USE`

#### `PathTracker.requestTemporaryFullAccuracy(purpose?: string): Promise<number>`
Requests temporary high-accuracy GPS access on Android 12+ / iOS 14+ (`0`: `FULL`, `1`: `REDUCED`).

#### `PathTracker.getProviderState(): Promise<ProviderChangeEvent>`
Queries live GPS availability, system location toggle state, airplane mode, and authorization status:
```typescript
const provider = await PathTracker.getProviderState();
console.log(`Enabled: ${provider.enabled}, GPS: ${provider.gps}, Status: ${provider.status}`);
```

#### `PathTracker.requestLocationSettings(): Promise<boolean>`
Prompts the user to enable device Location Services (opens the one-tap Google Play Services GPS resolution dialog on Android, or Settings alert on iOS). Resolves to `true` if Location Services are enabled after the prompt:
```typescript
const provider = await PathTracker.getProviderState();
if (!provider.enabled || !provider.gps) {
  const turnedOn = await PathTracker.requestLocationSettings();
  if (!turnedOn) {
    console.warn('User declined enabling GPS');
  }
}
```

---

### Odometer API

* `PathTracker.getOdometer(): Promise<number>` — Returns cumulative distance in meters.
* `PathTracker.setOdometer(value: number): Promise<number>` — Sets odometer distance in meters.
* `PathTracker.resetOdometer(): Promise<void>` — Resets accumulated odometer to `0` meters.

---

### Geofencing API

* `PathTracker.addGeofence(geofence: GeofenceZone): Promise<boolean>`
* `PathTracker.removeGeofence(identifier: string): Promise<boolean>`
* `PathTracker.removeGeofences(): Promise<boolean>`
* `PathTracker.getGeofences(): Promise<GeofenceZone[]>`

```typescript
await PathTracker.addGeofence({
  identifier: 'warehouse_hq',
  latitude: 37.785834,
  longitude: -122.406417,
  radius: 200,
  notifyOnEntry: true,
  notifyOnExit: true,
  notifyOnDwell: true,
  loiteringDelay: 30000, // 30 seconds dwell required before trigger
  extras: { siteCode: 'WH-01' },
});
```

> **Note:** On **Android**, user geofences require granted `ACCESS_FINE_LOCATION` (and `"Always"` / `ACCESS_BACKGROUND_LOCATION` for background & killed-state triggers); up to **99 custom geofences** are supported simultaneously (with 1 slot reserved for stationary sleep recovery) and survive device reboots. On **iOS**, CoreLocation supports **20 simultaneous monitored regions**, automatically prioritizing the 19 nearest zones around the user's location (plus 1 slot for stationary sleep).

---

### Offline Storage & HTTP Sync API

* `PathTracker.sync(): Promise<{ success: boolean; uploadedCount: number; remainingCount?: number }>` — Manually flushes queued SQLite records to `config.url`.
* `PathTracker.getPendingCount(): Promise<number>` — Unsynced records awaiting upload.
* `PathTracker.getCount(): Promise<number>` — Total records stored in SQLite.
* `PathTracker.getLocations(query?: { limit?: number; order?: 'ASC' | 'DESC' }): Promise<LocationPoint[]>` — Queries cached offline records.
* `PathTracker.destroyLocations(): Promise<boolean>` — Purges all cached records.
* `PathTracker.destroyLocation(uuid: string): Promise<boolean>` — Deletes a single record by UUID.

---

## 🔔 Event Listeners

All event listeners return a `Subscription` with `.remove()`:

```typescript
// 1. Real-time location fix
const subLocation = PathTracker.onLocation((location: LocationPoint) => { ... });

// 2. Motion pace change (Moving ⇄ Stationary)
const subMotion = PathTracker.onMotionChange((event: MotionChangeEvent) => { ... });

// 3. Geofence boundary crossing
const subGeofence = PathTracker.onGeofence((event: GeofenceEvent) => { ... });

// 4. HTTP background upload status
const subSync = PathTracker.onSyncStatus((event: SyncStatusEvent) => { ... });

// 5. System Low Power Mode / Battery Saver toggled
const subPower = PathTracker.onPowerSaveChange((event: PowerSaveChangeEvent) => { ... });

// 6. GPS Provider / Permission state changed
const subProvider = PathTracker.onProviderChange((event: ProviderChangeEvent) => { ... });

// Or using PathTracker.on(PathTracker.Event.ProviderChange, callback)

// Unsubscribe when component unmounts
subLocation.remove();
```

---

## 📱 Android OEM Battery Optimization (`deviceSettings`)

On many Android devices (Xiaomi, Samsung, Oppo, Vivo, OnePlus, Huawei, Asus), aggressive OEM battery managers restrict background services. `react-native-geo-trace` includes deep links to open the device's OEM settings screen:

```typescript
import { Platform, Alert } from 'react-native';
import PathTracker from 'react-native-geo-trace';

async function checkAndPromptBatteryOptimization() {
  if (Platform.OS !== 'android') return;

  const isIgnoring = await PathTracker.deviceSettings.isIgnoringBatteryOptimizations();

  if (!isIgnoring) {
    try {
      const request = await PathTracker.deviceSettings.showPowerManager();
      Alert.alert(
        `⚡ Enable Background Tracking (${request.manufacturer})`,
        `To ensure continuous tracking when your screen is locked, please enable Auto-Start and set Battery to 'Unrestricted'.`,
        [
          { text: 'Later', style: 'cancel' },
          { text: 'Open Settings', onPress: () => PathTracker.deviceSettings.show(request) },
        ]
      );
    } catch {
      const ignoreReq = await PathTracker.deviceSettings.showIgnoreBatteryOptimizations();
      await PathTracker.deviceSettings.show(ignoreReq);
    }
  }
}
```

---

## 📊 Location Data Schema (`LocationPoint`)

Every location emitted via `onLocation` or uploaded to `config.url` adheres to this schema:

```json
{
  "uuid": "d4e21a80-1a2b-4c3d-8e9f-0123456789ab",
  "timestamp": 1710595200000,
  "recorded_at": "2026-10-28T12:45:00.000Z",
  "is_moving": true,
  "odometer": 1420.5,
  "coords": {
    "latitude": 37.785834,
    "longitude": -122.406417,
    "accuracy": 5.2,
    "altitude": 14.8,
    "altitude_accuracy": 3.0,
    "heading": 84.2,
    "speed": 12.5
  },
  "activity": {
    "type": "in_vehicle",
    "confidence": 85
  },
  "battery": {
    "level": 0.88,
    "is_charging": false
  }
}
```

---

## 🧪 Testing & Route Simulation Guide

You can test the full SDK (continuous GPS tracking, odometer, geofencing, background execution, and HTTP sync) **for free in Development / Debug builds** without needing a license key.

### 1. Testing on iOS Simulator (Trip Simulation)
Apple's iOS Simulator includes built-in GPS trip presets so you can test movement speeds and geofence crossings without walking outside:

1. Open your app in the **iOS Simulator** (Debug build) and start tracking via `PathTracker.start()`.
2. In the macOS menu bar for Simulator, open **`Features` → `Location`** (on older Xcode versions: **`Device` → `Location`**) and pick a simulated trip:
   * **`City Run`** — Simulates running/walking pace to test `distanceFilter`, odometer increments, and `onLocation` events.
   * **`City Bicycle Ride`** — Simulates medium urban speed to test dynamic speed-based distance filter elasticity.
   * **`Freeway Drive`** — Simulates highway driving to test high-frequency updates and `autoSync` HTTP batches.
   * **`Custom Location...`** — Enter exact `Latitude` / `Longitude` coordinates to jump inside or outside a geofence zone (`ENTER`, `EXIT`, `DWELL`).
3. **Test Background & Stationary Sleep:**
   * Send the app to the background (`Cmd + Shift + H` or **`Device` → `Lock`**) while **`Freeway Drive`** or **`City Run`** is running to observe background updates and `showsBackgroundLocationIndicator`.
   * Switch Location to **`None`** or stay on a single **`Custom Location...`** for `stopTimeout` minutes to observe the transition into `STATIONARY` sleep (`onMotionChange`).

### 2. Testing on Android Emulator (Routes & Playback)
The Android Emulator lets you replay full multi-point driving/walking routes using Extended Controls:

1. Launch your app on the **Android Emulator** (Debug build) and grant location permissions when prompted.
2. Click the **`...` / `⋮` (Three-Dot Extended Controls)** icon on the emulator's side toolbar and select **`Location`**.
3. **Simulate Moving Routes (`Routes` tab):**
   * Switch to the **`Routes`** tab in the Location window.
   * Search start and destination points on the map (or load a `.gpx` / `.kml` route file), choose your playback speed, and click **`Play Route`**.
   * Verify `onLocation` breadcrumbs, notification speed/odometer updates, and `onGeofence` transitions as the marker crosses your configured zones.
4. **Simulate Static Points & Geofence Testing (`Single Points` tab):**
   * Use **`Single Points`** → **`Set Location`** to jump coordinates inside or outside registered `GeofenceZone` boundaries (`ENTER`, `EXIT`, and wait `loiteringDelay` ms for `DWELL`).
   * Toggle GPS off via Emulator Quick Settings to verify `LOCATION_SERVICES_DISABLED` and `PathTracker.requestLocationSettings()`.

### 3. Testing in Release Mode (Real Devices)
* In **Release / Production builds** on physical Android or iOS devices, offline cryptographic license verification is strictly enforced.
* To get a **Trial License Key for Release Mode testing**, contact **`info@izonnet.com`** with:
  * Your **iOS Bundle ID** (e.g., `com.yourcompany.app`)
  * Your **Android Package Name** + **Release keystore SHA-256 fingerprint**

---

## ⚠️ Platform & Hardware Limitations

Mobile operating systems impose strict hardware and privacy boundaries that **no third-party app or SDK can bypass programmatically**. Design your app UX around these platform limits:

1. **System Power Saving Mode / Battery Saver Cannot Be Bypassed:**
   * When Android **Battery Saver** / OEM **Power Saving** or iOS **Low Power Mode** is active, the OS restricts hardware GPS polling and background network sync (especially when the screen is off).
   * **What to do:** Use `PathTracker.deviceSettings.isPowerSaveMode()` and `PathTracker.onPowerSaveChange(...)` to warn users to disable Power Saving Mode for mission-critical trips.
2. **OEM Background Killers & Android Doze:**
   * Unlike system Power Saving Mode, per-app battery restrictions on Xiaomi, Samsung, Oppo, Vivo, OnePlus, Huawei, and Asus **can** be whitelisted by the user.
   * **What to do:** Guide users via `PathTracker.deviceSettings.showPowerManager()` and `showIgnoreBatteryOptimizations()` to enable **Auto-Start** and set Battery to **Unrestricted**.
3. **Device Master GPS / Location Switch OFF:**
   * Even with `"Always"` permission granted, if the user toggles device **Location** OFF in Quick Settings or System Settings, GPS hardware stops emitting fixes.
   * **What to do:** `PathTracker.start()` prompts the system location dialog (or rejects with `LOCATION_SERVICES_DISABLED` when `disableLocationAuthorizationAlert: true`). Monitor `onProviderChange` and call `PathTracker.requestLocationSettings()`.
4. **Android 11+ Two-Step Background Permission:**
   * Android 11+ prohibits granting `"Allow all the time"` from a single in-app popup; users must first allow `"While using the app"` and then enable `"Allow all the time"` in System Settings.
   * **What to do:** Configure `backgroundPermissionRationale` so `PathTracker.requestPermission()` displays a Google Play–compliant explanation before routing to Settings.
5. **Reduced / Approximate Location Precision (Android 12+ / iOS 14+):**
   * Users can choose **Approximate** location (~1–2 km accuracy), which degrades route fidelity and geofencing.
   * **What to do:** Check `accuracyAuthorization` (`1` = Reduced) in `getProviderState()` / `onProviderChange()` and request an upgrade via `PathTracker.requestTemporaryFullAccuracy()`.
6. **OS Geofence Limits & iOS Force-Quit:**
   * **iOS CoreLocation** limits each app to **20 simultaneous monitored circular regions** (with 1 slot reserved internally for the stationary sleep geofence when `stopOnTerminate: false`; if you add more than 19 zones, the SDK dynamically prioritizes the 19 nearest geofences). **Android Google Play Services** supports up to **99 active user geofences** (1 slot out of 100 reserved for stationary sleep).
   * If a user explicitly swipes away / force-quits the app on iOS, continuous GPS pauses until a significant location change / stationary geofence exit (~150m+) relaunches the app in the background (when `stopOnTerminate: false`).
7. **Indoor / Tunnel GPS Attenuation & Offline Queuing:**
   * Basements, underground garages, and tunnels block satellite signals; low-accuracy outliers are filtered automatically. During Airplane Mode or network loss, records remain safely stored in SQLite until connectivity returns.

---

## 💡 Best Practices

1. **Configure Optimal Device Permissions & Battery Settings (Recommended for Best Reliability):**
   The SDK performs best for continuous background routes, odometer accuracy, and geofencing when users grant these system settings:
   * **Android (`App info` Settings):**
     * **Permissions → Location:** Select **`Allow all the time`** and turn ON **`Use precise location`**.
     * **App battery usage → Allow background usage:** Toggle **ON** and select **`Unrestricted`** (instead of *Optimized*) so Android Doze/OEM power savers do not kill the tracking service in the background. Use `PathTracker.deviceSettings` to guide users directly to these screens.
   * **iOS (`Settings → <Your App> → Location`):**
     * Select **`Always`** and turn ON **`Precise Location`** (check `accuracyAuthorization` via `getProviderState()` and prompt `requestTemporaryFullAccuracy()` if Precision is off).
2. **Call `ready()` Early**: Call `PathTracker.ready(config)` once in your root App component so the engine restores its state before UI renders.
3. **Follow the Single-Source License Rule**: Prefer adding your license keys to `Info.plist` and `AndroidManifest.xml` so background auto-start services on device reboot can verify authorization immediately without waiting for JavaScript to mount.
4. **Handle App Store Review Guidelines (iOS)**: In App Store Connect, clearly describe why background location is required for your app's core features (navigation, fleet tracking, mileage logging) and match your `Info.plist` usage strings.
5. **Use `autoSync` with `batchSize`**: Batching points (e.g. `batchSize: 50`, `autoSyncThreshold: 10`) reduces cellular radio wakeups and saves battery.
6. **Handle GPS Toggle State**: Always listen to `onProviderChange` and handle `LOCATION_SERVICES_DISABLED` on `start()` (or use `requestLocationSettings()`) so users are prompted smoothly if device GPS is switched off.
7. **Clean up listeners**: Always call `.remove()` on event subscriptions in React `useEffect` cleanups to prevent memory leaks.

---

## 📄 License & Commercial Support

* **Evaluation Mode**: Free for local development & testing (iOS Simulator, Android Emulator, and Debug builds).
* **Commercial Production License**: Subject to commercial licensing terms (see [LICENSE](./LICENSE)). To obtain license keys, pricing, or enterprise support, contact **`info@izonnet.com`**.

---

#### Disclaimer & Production Responsibility

Before deploying any application integrating `react-native-geo-trace` to production, you are solely responsible for thoroughly testing and verifying the end-to-end integration—including runtime permissions, battery optimization behavior, geofencing, background execution, HTTP synchronization, and release license validation—on physical Android and iOS target devices.

This SDK is provided on an **"AS IS"** basis. While engineered for high reliability, the authors, maintainers, and **GeoTrace / Izonnet** make no warranties regarding uninterrupted operation across all OEM devices, operating system versions, or network conditions, and accept no liability for any direct, indirect, incidental, operational, financial, or data losses or damages resulting from improper integration, misconfiguration, unverified production deployment, OS background restrictions, or hardware limitations.
