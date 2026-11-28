/**
 * Custom Path Tracker - Main Public API Facade (`PathTracker`)
 * Unified cross-platform background geolocation & geofencing engine.
 */
import { DeviceSettings } from './DeviceSettings';
import { TrackerConfig, TrackerState, LocationPoint, LocationQuery, CurrentPositionOptions, MotionChangeEvent, GeofenceEvent, GeofenceZone, SyncStatusEvent, PowerSaveChangeEvent, ProviderChangeEvent, Subscription, LicenseStatus } from './types';
export * from './types';
export { DeviceSettings };
export declare const Event: {
    readonly Location: "location";
    readonly MotionChange: "motionchange";
    readonly Geofence: "geofence";
    readonly Http: "http";
    readonly ProviderChange: "providerchange";
    readonly PowerSaveChange: "powersavechange";
};
export type EventType = (typeof Event)[keyof typeof Event];
export default class PathTracker {
    static readonly Event: {
        readonly Location: "location";
        readonly MotionChange: "motionchange";
        readonly Geofence: "geofence";
        readonly Http: "http";
        readonly ProviderChange: "providerchange";
        readonly PowerSaveChange: "powersavechange";
    };
    static readonly AUTHORIZATION_STATUS_NOT_DETERMINED = 0;
    static readonly AUTHORIZATION_STATUS_RESTRICTED = 1;
    static readonly AUTHORIZATION_STATUS_DENIED = 2;
    static readonly AUTHORIZATION_STATUS_ALWAYS = 3;
    static readonly AUTHORIZATION_STATUS_WHEN_IN_USE = 4;
    static readonly ACCURACY_AUTHORIZATION_FULL = 0;
    static readonly ACCURACY_AUTHORIZATION_REDUCED = 1;
    /**
     * Device Power Management & Battery Optimization Subsystem
     */
    static get deviceSettings(): typeof DeviceSettings;
    /**
     * Initializes the tracking engine with supplied configuration.
     */
    static ready(config?: TrackerConfig): Promise<TrackerState>;
    /**
     * Dynamically reconfigures the tracker without interrupting active tracking.
     */
    static setConfig(config: TrackerConfig): Promise<TrackerState>;
    /**
     * Starts background tracking (launches persistent Foreground Service on Android).
     */
    static start(): Promise<TrackerState>;
    /**
     * Stops background tracking and terminates the foreground service.
     */
    static stop(): Promise<TrackerState>;
    /**
     * Toggles the pace between moving (active GPS) and stationary (150m sleep geofence).
     */
    static changePace(isMoving: boolean): Promise<TrackerState>;
    /**
     * Obtains a single fresh high-accuracy position snapshot on demand.
     * If device is stationary or a recent fix is available within options.maximumAge,
     * returns cached telemetry immediately without spinning up cold GPS hardware.
     */
    static getCurrentPosition(options?: CurrentPositionOptions): Promise<LocationPoint>;
    /**
     * Manually flushes offline queued SQLite records to the remote server.
     */
    static sync(): Promise<{
        success: boolean;
        uploadedCount: number;
        remainingCount?: number;
    }>;
    /**
     * Resets the accumulated odometer to 0 meters.
     */
    static resetOdometer(): Promise<void>;
    /**
     * Fetches current accumulated odometer distance in meters.
     */
    static getOdometer(): Promise<number>;
    /**
     * Sets odometer to a specific distance in meters.
     */
    static setOdometer(value: number): Promise<number>;
    /**
     * Returns current count of pending offline records awaiting upload.
     */
    static getPendingCount(): Promise<number>;
    /**
     * Returns total count of all records stored in the SQLite database.
     */
    static getCount(): Promise<number>;
    /**
     * Retrieves records currently buffered in the offline SQLite database.
     */
    static getLocations(query?: LocationQuery): Promise<LocationPoint[]>;
    /**
     * Purges all records from the offline SQLite database.
     */
    static destroyLocations(): Promise<boolean>;
    /**
     * Deletes a single buffered location record by its UUID.
     */
    static destroyLocation(uuid: string): Promise<boolean>;
    /**
     * Fetches the current runtime state of the tracker.
     */
    static getState(): Promise<TrackerState>;
    /**
     * Fetches the current offline cryptographic licensing status.
     */
    static getLicenseStatus(): Promise<LicenseStatus>;
    /**
     * Registers a circular geofence boundary with the tracking engine.
     */
    static addGeofence(geofence: GeofenceZone): Promise<boolean>;
    /**
     * Removes a registered geofence by its identifier.
     */
    static removeGeofence(identifier: string): Promise<boolean>;
    /**
     * Removes all registered geofences.
     */
    static removeGeofences(): Promise<boolean>;
    /**
     * Returns list of all registered geofences.
     */
    static getGeofences(): Promise<GeofenceZone[]>;
    /**
     * Listens to recorded location breadcrumbs.
     */
    static onLocation(callback: (location: LocationPoint) => void): Subscription;
    /**
     * Listens to pace transitions between Stationary and Moving.
     */
    static onMotionChange(callback: (event: MotionChangeEvent) => void): Subscription;
    /**
     * Listens to geofence transitions (ENTER, EXIT, DWELL).
     */
    static onGeofence(callback: (event: GeofenceEvent) => void): Subscription;
    /**
     * Listens to sync queue uploads (pending count & uploaded count).
     */
    static onSyncStatus(callback: (status: SyncStatusEvent) => void): Subscription;
    /**
     * Listens to device Power Save Mode transitions (Battery Saver ON / OFF).
     */
    static onPowerSaveChange(callback: (event: PowerSaveChangeEvent) => void): Subscription;
    /**
     * Fetches current location provider status and authorization state.
     */
    static getProviderState(): Promise<ProviderChangeEvent>;
    /**
     * Prompts the user to enable device Location Services (Google Play Services one-tap GPS dialog on Android,
     * or Settings prompt on iOS). Returns true if Location Services are enabled after the prompt.
     */
    static requestLocationSettings(): Promise<boolean>;
    /**
     * Listens to live location provider toggles (GPS turned on/off, airplane mode, permission changes).
     */
    static onProviderChange(callback: (event: ProviderChangeEvent) => void): Subscription;
    /**
     * Universal event listener registration.
     * e.g. PathTracker.on('providerchange', callback) or PathTracker.on(PathTracker.Event.Location, callback)
     */
    static on(event: string, callback: (...args: any[]) => void): Subscription;
    /**
     * Universal event listener registration.
     */
    static addListener(event: string, callback: (...args: any[]) => void): Subscription;
    /**
     * Requests device runtime location or motion permissions.
     * Returns AuthorizationStatus: 2 (DENIED), 3 (ALWAYS), 4 (WHEN_IN_USE).
     */
    static requestPermission(permission?: 'location' | 'motion'): Promise<number>;
    /**
     * Requests temporary full high-accuracy GPS authorization (Android 12+ / iOS 14+).
     */
    static requestTemporaryFullAccuracy(purpose?: string): Promise<number>;
    /**
     * Registers a headless JS task to process location events in the background
     * when the app is completely terminated (swipe-killed).
     */
    static registerHeadlessTask(task: (event: any) => Promise<void>): void;
}
//# sourceMappingURL=index.d.ts.map