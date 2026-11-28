/**
 * GeoTrace - Type Definitions & API Contracts
 * High-precision background location tracking, geofencing, and offline sync engine models.
 *
 * All interfaces and types are strictly compatible with industry standard geolocation specs.
 */
/**
 * Status enumeration for offline cryptographic license verification.
 */
export type LicenseStatusCode = 'ACTIVE' | 'EXPIRED' | 'NOT_YET_VALID' | 'PLATFORM_MISMATCH' | 'APP_ID_MISMATCH' | 'CERT_MISMATCH' | 'VERSION_EXCEEDED' | 'INVALID_SIGNATURE' | 'MALFORMED' | 'MISSING';
/**
 * Result model representing the offline cryptographic license verification state.
 */
export interface LicenseStatus {
    /**
     * True if the license signature and all security claims are valid.
     */
    isValid: boolean;
    /**
     * Status code detailing validation result.
     */
    status: LicenseStatusCode;
    /**
     * Application reverse-DNS package identifier bound to the license.
     */
    appId?: string;
    /**
     * Customer / organization registered for this license.
     */
    customer?: string;
    /**
     * Commercial invoice / purchase order reference.
     */
    order?: string;
    /**
     * Subscription tier ('eval', 'standard', 'pro', 'enterprise', 'none').
     */
    tier?: 'eval' | 'standard' | 'pro' | 'enterprise' | 'none';
    /**
     * Whitelisted feature modules permitted by this license.
     */
    entitlements?: string[];
    /**
     * Unix epoch timestamp cutoff for SDK version builds.
     */
    maxBuildStamp?: number;
    /**
     * Expiration Unix timestamp in seconds (null or 0 for perpetual licenses).
     */
    exp?: number;
    /**
     * Detailed diagnostic message if verification failed.
     */
    errorMessage?: string;
}
/**
 * Operating mode of the location tracking engine.
 * - `LOCATION`: Full GPS continuous background tracking with dynamic distance filtering.
 * - `GEOFENCE`: Low-power monitoring restricted exclusively to circular geofences.
 * - `STATIONARY`: Device is at rest; GPS is powered down and stationary sleep geofence is active.
 */
export type TrackingMode = 'LOCATION' | 'GEOFENCE' | 'STATIONARY';
/**
 * Desired hardware GPS accuracy preset.
 * - `HIGH`: High accuracy navigation GPS (Priority: PRIORITY_HIGH_ACCURACY). Best for driving/walking routes.
 * - `MEDIUM`: Cell tower and Wi-Fi triangulation (Priority: PRIORITY_BALANCED_POWER_ACCURACY).
 * - `LOW`: Passive coarse location updates (Priority: PRIORITY_LOW_POWER). Lowest battery consumption.
 */
export type AccuracyLevel = 'HIGH' | 'MEDIUM' | 'LOW';
/**
 * Activity type classified by Google Play Services Activity Recognition (ARS) / iOS CMMotionActivity.
 */
export type MotionActivityType = 'still' | 'on_foot' | 'walking' | 'running' | 'in_vehicle' | 'on_bicycle' | 'unknown';
/**
 * Geographical coordinates and kinematic motion telemetry of a single GPS fix.
 */
export interface GeoCoords {
    /**
     * Geographic latitude in decimal degrees.
     * @example 37.7749
     */
    latitude: number;
    /**
     * Geographic longitude in decimal degrees.
     * @example -122.4194
     */
    longitude: number;
    /**
     * Horizontal position accuracy radius in meters (68% confidence circle).
     * Lower numbers denote higher precision (e.g. 3m - 15m is optimal GPS).
     * @unit meters
     * @example 8.5
     */
    accuracy: number;
    /**
     * Altitude above the WGS 84 reference ellipsoid in meters.
     * Optional; only available when hardware GPS has 3D fix.
     * @unit meters
     * @example 142.3
     */
    altitude?: number;
    /**
     * Vertical accuracy of the altitude measurement in meters.
     * @unit meters
     * @example 4.0
     */
    altitude_accuracy?: number;
    /**
     * Direction of device travel in degrees clockwise from true North (0.0° - 359.9°).
     * Negative or NaN when bearing is unknown.
     * @unit degrees (0.0° - 359.9°)
     * @example 184.2
     */
    heading?: number;
    /**
     * Heading/bearing accuracy in degrees.
     * @unit degrees
     * @example 5.0
     */
    heading_accuracy?: number;
    /**
     * Ground instantaneous speed of the device in meters per second (m/s).
     * To convert to km/h, multiply by 3.6: `(speed * 3.6)`.
     * @unit meters/second (m/s)
     * @example 11.2 (approx 40.3 km/h)
     */
    speed?: number;
    /**
     * Speed accuracy estimate in meters per second (m/s).
     * @unit meters/second (m/s)
     * @example 0.5
     */
    speed_accuracy?: number;
}
/**
 * Real-time physical motion activity state and classifier certainty.
 */
export interface MotionActivity {
    /**
     * Detected physical activity type.
     */
    type: MotionActivityType;
    /**
     * Classifier confidence percentage score from 0 to 100.
     * Higher values mean higher certainty from accelerometer/gyroscope sensors.
     * @unit percentage (0 - 100)
     * @example 95
     */
    confidence: number;
}
/**
 * Device battery state captured at the exact moment of coordinate recording.
 */
export interface BatteryStatus {
    /**
     * Battery charge level from 0.0 (empty) to 1.0 (fully charged).
     * Value is -1 if battery status cannot be determined.
     * @example 0.85 (85% battery)
     */
    level: number;
    /**
     * True if device is plugged into AC wall adapter, USB, or wireless charger.
     */
    is_charging: boolean;
}
/**
 * Geofence transition boundary action.
 * - `ENTER`: User entered the circular boundary zone.
 * - `EXIT`: User left the circular boundary zone.
 * - `DWELL`: User entered and remained inside the zone for at least `loiteringDelay` ms.
 */
export type GeofenceAction = 'ENTER' | 'EXIT' | 'DWELL';
/**
 * Metadata attached to a location point when it is triggered by a geofence transition.
 */
export interface GeofenceTrigger {
    /**
     * Unique client-defined identifier of the triggered geofence.
     * @example "warehouse_zone_12"
     */
    identifier: string;
    /**
     * The boundary transition that triggered this event.
     */
    action: GeofenceAction;
    /**
     * ISO-8601 formatted timestamp of the transition.
     * @example "2026-10-28T12:30:00.000Z"
     */
    timestamp: string;
}
/**
 * Circular geographical region boundary registered with the native Geofencing subsystem.
 */
export interface GeofenceZone {
    /**
     * Unique alphanumeric identifier for this geofence zone.
     * @example "client_branch_007"
     */
    identifier: string;
    /**
     * Center latitude of the circular zone in decimal degrees.
     * @example 28.6139
     */
    latitude: number;
    /**
     * Center longitude of the circular zone in decimal degrees.
     * @example 77.2090
     */
    longitude: number;
    /**
     * Radius of the circular zone boundary in meters.
     * Recommended minimum is 100m - 150m for reliable cellular/GPS detection.
     * @unit meters
     * @example 150
     */
    radius: number;
    /**
     * Trigger an event when device crosses from outside to inside the zone.
     * @default true
     */
    notifyOnEntry?: boolean;
    /**
     * Trigger an event when device crosses from inside to outside the zone.
     * @default true
     */
    notifyOnExit?: boolean;
    /**
     * Trigger an event when device remains inside the zone for `loiteringDelay` duration.
     * @default false
     */
    notifyOnDwell?: boolean;
    /**
     * Minimum duration in milliseconds the device must remain inside before DWELL triggers.
     * Only evaluated when `notifyOnDwell: true`.
     * @unit milliseconds
     * @default 30000 (30 seconds)
     * @example 60000 (1 minute)
     */
    loiteringDelay?: number;
    /**
     * Optional custom key-value metadata attached to this geofence and returned on trigger events.
     */
    extras?: Record<string, any>;
}
/**
 * Event payload emitted to `onGeofence` listener upon boundary transition.
 */
export interface GeofenceEvent {
    /**
     * Identifier of the geofence that was crossed.
     */
    identifier: string;
    /**
     * The transition action that occurred ('ENTER', 'EXIT', or 'DWELL').
     */
    action: GeofenceAction;
    /**
     * The exact LocationPoint recorded at the moment of geofence crossing.
     */
    location: LocationPoint;
    /**
     * Unix epoch timestamp in milliseconds when the transition happened.
     * @unit milliseconds
     */
    timestamp: number;
    /**
     * Optional custom metadata attached when the geofence was registered.
     */
    extras?: Record<string, any>;
}
/**
 * Primary location breadcrumb entity recorded by the engine and stored in local SQLite database.
 * This object is serialized to JSON and transmitted to the backend HTTP ingestion endpoint.
 */
export interface LocationPoint {
    /**
     * RFC-4122 Version 4 UUID unique identifier.
     * Used for deduplication and idempotency on both mobile SQLite and cloud MongoDB.
     * @example "b947c6a4-4a25-4a6c-9407-35d21820921f"
     */
    uuid: string;
    /**
     * Unix epoch timestamp in milliseconds when coordinate was recorded by hardware GPS.
     * @unit milliseconds
     * @example 1793184600000
     */
    timestamp: number;
    /**
     * Standard ISO-8601 formatted date-time string.
     * @example "2026-10-28T12:45:00.000Z"
     */
    recorded_at?: string;
    /**
     * Cumulative travel distance in meters tracked by the native Odometer engine.
     * Reset to 0 at the start of a trip using `PathTracker.resetOdometer()`.
     * @unit meters
     * @example 1420.5 (1.42 km)
     */
    odometer: number;
    /**
     * Accumulated GPS measurement error uncertainty in meters.
     * @unit meters
     * @example 12.4
     */
    odometer_error?: number;
    /**
     * Motion pace state at the time of recording:
     * - `true`: Device was in active motion (GPS moving mode).
     * - `false`: Device was at rest / stationary.
     */
    is_moving: boolean;
    /**
     * Geographical coordinates (latitude, longitude, accuracy, speed, heading, altitude).
     */
    coords: GeoCoords;
    /**
     * Device battery status (level, charging state).
     */
    battery: BatteryStatus;
    /**
     * Activity recognition classifier output (walking, in_vehicle, still, etc.).
     */
    activity: MotionActivity;
    /**
     * Populated if this point was generated by a geofence transition.
     */
    geofence?: GeofenceTrigger;
    /**
     * Optional custom event identifier or reason (e.g. 'motionchange', 'geofence', 'heartbeat').
     */
    event?: string;
    /**
     * Optional custom metadata dictionary attached via `getCurrentPosition({ extras })` or geofences.
     */
    extras?: Record<string, any>;
}
/**
 * Filter options for querying offline cached records from SQLite database via `PathTracker.getLocations()`.
 */
export interface LocationQuery {
    /**
     * Maximum number of records to return.
     * @default 100
     * @example 50
     */
    limit?: number;
    /**
     * Chronological sort order by timestamp:
     * - `ASC`: Oldest to newest (FIFO, suitable for replay).
     * - `DESC`: Newest to oldest (LIFO, suitable for latest telemetry).
     * @default 'ASC'
     */
    order?: 'ASC' | 'DESC';
}
/**
 * Configuration options for on-demand position queries via `PathTracker.getCurrentPosition()`.
 */
export interface CurrentPositionOptions {
    /**
     * Maximum duration in milliseconds to wait for a high-accuracy GPS fix before falling back or timing out.
     * @unit milliseconds
     * @default 10000 (10 seconds)
     * @example 5000 (5 seconds)
     */
    timeout?: number;
    /**
     * Maximum allowable age in milliseconds of an existing cached location fix.
     * If a location was recorded within `maximumAge`, it is returned immediately without spinning up cold GPS hardware.
     * @unit milliseconds
     * @default 30000 (30 seconds)
     * @example 60000 (1 minute)
     */
    maximumAge?: number;
    /**
     * Desired accuracy threshold in meters. Fixes matching this accuracy satisfy the request immediately.
     * @unit meters
     * @default 20
     */
    desiredAccuracy?: number;
    /**
     * Whether to persist the obtained position fix to the offline SQLite database.
     * @default true
     */
    persist?: boolean;
    /**
     * Optional custom payload or metadata dictionary to attach to the recorded position.
     */
    extras?: Record<string, any>;
}
/**
 * Event payload emitted to `onMotionChange` listener when device transitions between moving and resting.
 */
export interface MotionChangeEvent {
    /**
     * True if device entered active MOVING state; false if device entered STATIONARY resting state.
     */
    isMoving: boolean;
    /**
     * Position fix recorded at the moment of state transition.
     */
    location: LocationPoint;
}
/**
 * Event payload emitted to `onSyncStatus` listener after HTTP upload attempts.
 */
export interface SyncStatusEvent {
    /**
     * Number of unsynced location records remaining in local SQLite queue.
     */
    pending: number;
    /**
     * Number of location records successfully uploaded in the latest HTTP batch.
     */
    synced: number;
    /**
     * True if HTTP batch upload succeeded (HTTP 200/201/204 response from remote server).
     */
    success: boolean;
    /**
     * Optional diagnostic or network error message if upload failed.
     */
    message?: string;
}
/**
 * Engine configuration options provided to `PathTracker.ready(config)` or `PathTracker.setConfig(config)`.
 */
export interface TrackerConfig {
    /**
     * Cryptographic offline license key string (e.g. from Platform.select({ ios: '...', android: '...' })).
     * If omitted, the native SDK automatically falls back to Info.plist (iOS) or AndroidManifest.xml (Android).
     */
    license?: string;
    /**
     * Minimum distance in meters the device must physically move horizontally
     * before a new location point is accepted and recorded.
     * Lower values increase accuracy and frequency; higher values save battery.
     * @unit meters
     * @default 10
     * @example 15
     */
    distanceFilter?: number;
    /**
     * Desired hardware GPS precision preset.
     * - `HIGH`: High precision GPS navigation (optimal for tracking trips).
     * - `MEDIUM`: Balanced cellular/Wi-Fi positioning (moderate battery consumption).
     * - `LOW`: Passive/cell-tower positioning (minimal battery consumption).
     * @default 'HIGH'
     */
    desiredAccuracy?: AccuracyLevel;
    /**
     * Radius of the circular stationary geofence in meters deployed when device comes to a complete rest.
     * When stationary, GPS powers down; device only wakes up when exiting this radius.
     * @unit meters
     * @default 150
     * @example 200
     */
    stationaryRadius?: number;
    /**
     * Inactivity window in minutes before the tracker automatically transitions
     * from active MOVING mode to STATIONARY sleep mode.
     * @unit minutes
     * @default 5
     * @example 3
     */
    stopTimeout?: number;
    /**
     * Disables the speed-dependent elastic distance filter algorithm.
     * When true, the fixed `distanceFilter` is used regardless of vehicle velocity.
     * @default false
     */
    disableElasticity?: boolean;
    /**
     * Multiplier applied to the speed elasticity scaling step.
     * @default 1.0
     */
    elasticityMultiplier?: number;
    /**
     * Controls whether to continue location tracking after the application is terminated.
     * If false on iOS, arms stationary geofence and SLC so that when user moves, iOS relaunches tracking in background.
     * @default true on iOS, false on Android
     */
    stopOnTerminate?: boolean;
    /**
     * Controls whether to resume location-tracking after the device reboots.
     * @default false on iOS, true on Android
     */
    startOnBoot?: boolean;
    /**
     * (iOS only) Prevent iOS from completely suspending the app in the background while in the stationary state.
     * GeoTrace standard: Ensures motion detector and background location monitoring remain active.
     * @default false
     */
    preventSuspend?: boolean;
    /**
     * (iOS only) Rate in seconds for heartbeat events while the app is in the background.
     * @unit seconds
     * @default 60
     */
    heartbeatInterval?: number;
    /**
     * Remote server endpoint URL to which location JSON payloads are transmitted via HTTP POST.
     * If omitted, records are safely queued in local SQLite until a sync URL is supplied.
     * @example "https://api.geotrace.com/api/v1/locations"
     */
    url?: string;
    /**
     * Custom HTTP request headers attached to every sync POST request.
     * Commonly used for authentication tokens, bearer headers, and tenant IDs.
     * @example { "Authorization": "Bearer eyJhbGciOi...", "x-trip-id": "trip_671a" }
     */
    headers?: Record<string, string>;
    /**
     * Static key-value parameters merged into the root of every HTTP POST JSON body.
     * @example { "vehicleId": "VH-902", "driverId": "DRV-10" }
     */
    params?: Record<string, string>;
    /**
     * Automatically flush queued location records to the remote HTTP URL as soon
     * as new fixes are recorded or when `autoSyncThreshold` is reached.
     * If false, uploads only occur when `PathTracker.sync()` is called manually.
     * @default true
     */
    autoSync?: boolean;
    /**
     * Minimum count of pending records in local SQLite required before autoSync triggers an HTTP upload.
     * Setting to 1 uploads each fix in near real-time (0 triggers immediately on Android).
     * @default 1 on iOS, 0 on Android
     * @example 5
     */
    autoSyncThreshold?: number;
    /**
     * Controls payload serialization structure:
     * - `true`: Transmits an array of location objects: `[ { uuid, coords, ... }, ... ]`.
     * - `false`: Transmits single location object per HTTP request.
     * @default true
     */
    batchSync?: boolean;
    /**
     * HTTP request method used for transmitting location payloads ('POST' or 'PUT').
     * @default 'POST'
     */
    method?: 'POST' | 'PUT';
    /**
     * Root JSON property name wrapping the locations payload.
     * Pass `'.'` on Android to send raw JSON arrays/objects without a wrapper property.
     * @default undefined on iOS (raw JSON), 'location' on Android
     * @example "locations" or "data"
     */
    httpRootProperty?: string;
    /**
     * Maximum number of location records to pack into a single HTTP POST batch.
     * @default 50
     * @example 100
     */
    batchSize?: number;
    /**
     * Alias for `batchSize` matching industry convention.
     * @default 50
     */
    maxBatchSize?: number;
    /**
     * Maximum number of days to keep offline records in local SQLite storage before FIFO auto-pruning.
     * @unit days
     * @default 3
     */
    maxDaysToPersist?: number;
    /**
     * Maximum number of records retained in local SQLite storage before oldest records are pruned.
     * @default 10000
     */
    maxRecordsToPersist?: number;
    /**
     * HTTP connection, read, and write timeout in milliseconds.
     * @unit milliseconds
     * @default 60000 (60 seconds)
     */
    httpTimeout?: number;
    /**
     * Title text rendered on the persistent Android Foreground Service notification bar.
     * @default "GeoTrace Tracking Active"
     */
    notificationTitle?: string;
    /**
     * Body text rendered on the persistent Android Foreground Service notification bar.
     * Real-time metrics (speed, distance) are appended automatically by the native service.
     * @default "Continuous location tracking enabled."
     */
    notificationText?: string;
    /**
     * (iOS only) Controls the persistent blue location indicator bar/pill in the status bar
     * when running in the background.
     * @default true
     */
    showsBackgroundLocationIndicator?: boolean;
    /**
     * Enable verbose native console logging (Logcat / Xcode Console) for troubleshooting GPS & sync pipelines.
     * Set to `false` in production release builds.
     * @default false
     */
    debug?: boolean;
    /**
     * Desired location authorization level to request ('Always' or 'WhenInUse').
     * @default 'Always'
     */
    locationAuthorizationRequest?: 'Always' | 'WhenInUse' | 'Any';
    /**
     * Disables automatic system location settings / authorization alerts on `start()` or `requestPermission()`.
     * When true, `start()` rejects immediately with `LOCATION_SERVICES_DISABLED` if GPS is off instead of
     * presenting the default system resolution prompt, allowing apps to render custom UI.
     * @default false
     */
    disableLocationAuthorizationAlert?: boolean;
    /**
     * Disables motion activity recognition updates (accelerometer / CMMotionActivity / ARS).
     * @default false
     */
    disableMotionActivityUpdates?: boolean;
    /**
     * Custom in-app rationale dialog configuration shown before Android 11+ background location settings prompt.
     * Required for Google Play Store compliance. Supports template tokens: `{applicationName}` and `{backgroundPermissionOptionLabel}`.
     */
    backgroundPermissionRationale?: {
        title?: string;
        message?: string;
        positiveAction?: string;
        negativeAction?: string;
    };
}
/**
 * Snapshot of the current runtime state of the tracker returned by `PathTracker.getState()`, `start()`, and `stop()`.
 */
export interface TrackerState {
    /**
     * True if background location service is actively running.
     */
    enabled: boolean;
    /**
     * True if tracker is currently in active MOVING mode; false if in STATIONARY resting mode.
     */
    isMoving: boolean;
    /**
     * Current lifetime accumulated distance in meters tracked by the odometer.
     * @unit meters
     */
    odometer: number;
    /**
     * Current active operating mode ('LOCATION', 'GEOFENCE', or 'STATIONARY').
     */
    trackingMode: TrackingMode;
    /**
     * Number of location records currently buffered in local SQLite awaiting cloud synchronization.
     */
    pendingSyncCount: number;
    /**
     * Current permission authorization status (0: NOT_DETERMINED, 2: DENIED, 3: ALWAYS, 4: WHEN_IN_USE).
     */
    authorizationStatus?: AuthorizationStatus;
    /**
     * Current precision accuracy authorization (0: FULL, 1: REDUCED).
     */
    accuracyAuthorization?: AccuracyAuthorization;
    /**
     * Current offline cryptographic licensing status.
     */
    licenseStatus?: LicenseStatus;
}
/**
 * Event subscription handle returned by event listeners. Call `remove()` to unregister and prevent memory leaks.
 */
export interface Subscription {
    /**
     * Detaches the callback from the native event emitter.
     */
    remove: () => void;
}
/**
 * System settings action target for manufacturer power optimization whitelisting.
 * - `IGNORE_BATTERY_OPTIMIZATIONS`: Standard Android system "Doze" battery optimization prompt.
 * - `POWER_MANAGER`: Proprietary OEM autostart / task killer screen (Xiaomi, Samsung, Huawei, Oppo, Vivo, Asus).
 */
export type DeviceSettingsAction = 'IGNORE_BATTERY_OPTIMIZATIONS' | 'POWER_MANAGER';
/**
 * Telemetry descriptor containing device OEM manufacturer info and user prompt history.
 */
export interface DeviceSettingsRequest {
    /**
     * The targeted system settings action.
     */
    action: DeviceSettingsAction;
    /**
     * Hardware device manufacturer name in lowercase (e.g. "xiaomi", "samsung", "huawei", "google").
     */
    manufacturer: string;
    /**
     * Hardware device model string (e.g. "Pixel 8", "SM-S918B", "Redmi Note 12").
     */
    model: string;
    /**
     * OS release version string (e.g. "14", "13", "12").
     */
    version: string;
    /**
     * True if user has previously been presented with this settings dialog.
     */
    seen: boolean;
    /**
     * Unix epoch timestamp in milliseconds when user was last prompted.
     * Used to prevent repeatedly nagging the user.
     * @unit milliseconds
     */
    lastSeenAt: number;
}
/**
 * Hardware and operating system platform metadata.
 */
export interface DeviceInfo {
    /**
     * Device manufacturer name (e.g. "Samsung", "Google", "Xiaomi", "Apple").
     */
    manufacturer: string;
    /**
     * Device commercial model name (e.g. "Galaxy S23", "Pixel 7 Pro", "iPhone 15").
     */
    model: string;
    /**
     * Operating system version string (e.g. "14.0", "17.4").
     */
    version: string;
    /**
     * Android API level / SDK INT integer (e.g. 34 for Android 14, 33 for Android 13).
     */
    sdkInt?: number;
    /**
     * Hardware brand descriptor.
     */
    brand?: string;
    /**
     * Operating system platform identifier ('android' or 'ios').
     */
    platform: 'android' | 'ios';
}
/**
 * Event payload emitted to `onPowerSaveChange` listener when device enters or exits Battery Saver mode.
 */
export interface PowerSaveChangeEvent {
    /**
     * True if device is currently running in OS Battery Saver / Power Save mode; false otherwise.
     */
    isPowerSaveMode: boolean;
}
/**
 * Location permission authorization status code.
 * Standardized AuthorizationStatus contract:
 * - `0`: `NOT_DETERMINED` - Permission has not yet been requested from user.
 * - `1`: `RESTRICTED` - Location services restricted (e.g. parental controls).
 * - `2`: `DENIED` - User explicitly denied location permissions.
 * - `3`: `ALWAYS` - Background location authorized ("Allow all the time"). Optimal for 24/7 fleet tracking.
 * - `4`: `WHEN_IN_USE` - Foreground only authorized ("While using the app").
 */
export type AuthorizationStatus = 0 | 1 | 2 | 3 | 4;
/**
 * Precision level granted by user on Android 12+ / iOS 14+:
 * - `0`: `FULL` - Precise, high-accuracy GPS coordinates available.
 * - `1`: `REDUCED` - Approximate / coarse location only (~1-2 km precision).
 */
export type AccuracyAuthorization = 0 | 1;
/**
 * Real-time event payload emitted to `onProviderChange` and returned by `getProviderState()`.
 * Emitted whenever GPS toggle, Airplane Mode, or location permission is changed by the user.
 */
export interface ProviderChangeEvent {
    /**
     * Master availability flag. True only when both hardware GPS is enabled AND permissions are granted.
     */
    enabled: boolean;
    /**
     * Current runtime permission authorization state (0: NOT_DETERMINED, 2: DENIED, 3: ALWAYS, 4: WHEN_IN_USE).
     */
    status: AuthorizationStatus;
    /**
     * True if Network / Wi-Fi / Cell-tower coarse location provider is enabled in device settings.
     */
    network: boolean;
    /**
     * True if hardware GPS satellite receiver is enabled in device settings.
     */
    gps: boolean;
    /**
     * Accuracy authorization level granted by the user (0: FULL precise GPS, 1: REDUCED approximate).
     */
    accuracyAuthorization: AccuracyAuthorization;
    /**
     * True if device is currently in Airplane Mode (optional; Android specific).
     */
    airplane?: boolean;
}
//# sourceMappingURL=types.d.ts.map