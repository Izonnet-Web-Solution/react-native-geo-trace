"use strict";
/**
 * Custom Path Tracker - Main Public API Facade (`PathTracker`)
 * Unified cross-platform background geolocation & geofencing engine.
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Event = exports.DeviceSettings = void 0;
const react_native_1 = require("react-native");
const NativeModule_1 = require("./NativeModule");
const DeviceSettings_1 = require("./DeviceSettings");
Object.defineProperty(exports, "DeviceSettings", { enumerable: true, get: function () { return DeviceSettings_1.DeviceSettings; } });
__exportStar(require("./types"), exports);
exports.Event = {
    Location: 'location',
    MotionChange: 'motionchange',
    Geofence: 'geofence',
    Http: 'http',
    ProviderChange: 'providerchange',
    PowerSaveChange: 'powersavechange',
};
const HEADLESS_TASK_KEY = 'PathTrackingHeadlessTask';
class PathTracker {
    /**
     * Device Power Management & Battery Optimization Subsystem
     */
    static get deviceSettings() {
        return DeviceSettings_1.DeviceSettings;
    }
    /**
     * Initializes the tracking engine with supplied configuration.
     */
    static async ready(config = {}) {
        return NativeModule_1.NativeBridgeResolver.ready(config);
    }
    /**
     * Dynamically reconfigures the tracker without interrupting active tracking.
     */
    static async setConfig(config) {
        return NativeModule_1.NativeBridgeResolver.setConfig(config);
    }
    /**
     * Starts background tracking (launches persistent Foreground Service on Android).
     */
    static async start() {
        return NativeModule_1.NativeBridgeResolver.start();
    }
    /**
     * Stops background tracking and terminates the foreground service.
     */
    static async stop() {
        return NativeModule_1.NativeBridgeResolver.stop();
    }
    /**
     * Toggles the pace between moving (active GPS) and stationary (150m sleep geofence).
     */
    static async changePace(isMoving) {
        return NativeModule_1.NativeBridgeResolver.changePace(isMoving);
    }
    /**
     * Obtains a single fresh high-accuracy position snapshot on demand.
     * If device is stationary or a recent fix is available within options.maximumAge,
     * returns cached telemetry immediately without spinning up cold GPS hardware.
     */
    static async getCurrentPosition(options) {
        return NativeModule_1.NativeBridgeResolver.getCurrentPosition(options);
    }
    /**
     * Manually flushes offline queued SQLite records to the remote server.
     */
    static async sync() {
        return NativeModule_1.NativeBridgeResolver.sync();
    }
    /**
     * Resets the accumulated odometer to 0 meters.
     */
    static async resetOdometer() {
        return NativeModule_1.NativeBridgeResolver.resetOdometer();
    }
    /**
     * Fetches current accumulated odometer distance in meters.
     */
    static async getOdometer() {
        return NativeModule_1.NativeBridgeResolver.getOdometer();
    }
    /**
     * Sets odometer to a specific distance in meters.
     */
    static async setOdometer(value) {
        return NativeModule_1.NativeBridgeResolver.setOdometer(value);
    }
    /**
     * Returns current count of pending offline records awaiting upload.
     */
    static async getPendingCount() {
        return NativeModule_1.NativeBridgeResolver.getPendingCount();
    }
    /**
     * Returns total count of all records stored in the SQLite database.
     */
    static async getCount() {
        return NativeModule_1.NativeBridgeResolver.getCount();
    }
    /**
     * Retrieves records currently buffered in the offline SQLite database.
     */
    static async getLocations(query) {
        return NativeModule_1.NativeBridgeResolver.getLocations(query);
    }
    /**
     * Purges all records from the offline SQLite database.
     */
    static async destroyLocations() {
        return NativeModule_1.NativeBridgeResolver.destroyLocations();
    }
    /**
     * Deletes a single buffered location record by its UUID.
     */
    static async destroyLocation(uuid) {
        return NativeModule_1.NativeBridgeResolver.destroyLocation(uuid);
    }
    /**
     * Fetches the current runtime state of the tracker.
     */
    static async getState() {
        return NativeModule_1.NativeBridgeResolver.getState();
    }
    /**
     * Fetches the current offline cryptographic licensing status.
     */
    static async getLicenseStatus() {
        return NativeModule_1.NativeBridgeResolver.getLicenseStatus();
    }
    /**
     * Registers a circular geofence boundary with the tracking engine.
     */
    static async addGeofence(geofence) {
        return NativeModule_1.NativeBridgeResolver.addGeofence(geofence);
    }
    /**
     * Removes a registered geofence by its identifier.
     */
    static async removeGeofence(identifier) {
        return NativeModule_1.NativeBridgeResolver.removeGeofence(identifier);
    }
    /**
     * Removes all registered geofences.
     */
    static async removeGeofences() {
        return NativeModule_1.NativeBridgeResolver.removeGeofences();
    }
    /**
     * Returns list of all registered geofences.
     */
    static async getGeofences() {
        return NativeModule_1.NativeBridgeResolver.getGeofences();
    }
    // --- Event Subscriptions ---
    /**
     * Listens to recorded location breadcrumbs.
     */
    static onLocation(callback) {
        return NativeModule_1.NativeBridgeResolver.onLocation(callback);
    }
    /**
     * Listens to pace transitions between Stationary and Moving.
     */
    static onMotionChange(callback) {
        return NativeModule_1.NativeBridgeResolver.onMotionChange(callback);
    }
    /**
     * Listens to geofence transitions (ENTER, EXIT, DWELL).
     */
    static onGeofence(callback) {
        return NativeModule_1.NativeBridgeResolver.onGeofence(callback);
    }
    /**
     * Listens to sync queue uploads (pending count & uploaded count).
     */
    static onSyncStatus(callback) {
        return NativeModule_1.NativeBridgeResolver.onSyncStatus(callback);
    }
    /**
     * Listens to device Power Save Mode transitions (Battery Saver ON / OFF).
     */
    static onPowerSaveChange(callback) {
        return NativeModule_1.NativeBridgeResolver.onPowerSaveChange(callback);
    }
    /**
     * Fetches current location provider status and authorization state.
     */
    static async getProviderState() {
        return NativeModule_1.NativeBridgeResolver.getProviderState();
    }
    /**
     * Prompts the user to enable device Location Services (Google Play Services one-tap GPS dialog on Android,
     * or Settings prompt on iOS). Returns true if Location Services are enabled after the prompt.
     */
    static async requestLocationSettings() {
        return NativeModule_1.NativeBridgeResolver.requestLocationSettings();
    }
    /**
     * Listens to live location provider toggles (GPS turned on/off, airplane mode, permission changes).
     */
    static onProviderChange(callback) {
        return NativeModule_1.NativeBridgeResolver.onProviderChange(callback);
    }
    /**
     * Universal event listener registration.
     * e.g. PathTracker.on('providerchange', callback) or PathTracker.on(PathTracker.Event.Location, callback)
     */
    static on(event, callback) {
        return this.addListener(event, callback);
    }
    /**
     * Universal event listener registration.
     */
    static addListener(event, callback) {
        const normalized = event.toLowerCase();
        switch (normalized) {
            case 'location':
            case 'onlocation':
                return this.onLocation(callback);
            case 'motionchange':
            case 'onmotionchange':
                return this.onMotionChange(callback);
            case 'geofence':
            case 'ongeofence':
                return this.onGeofence(callback);
            case 'http':
            case 'syncstatus':
            case 'onsyncstatus':
                return this.onSyncStatus(callback);
            case 'powersavechange':
            case 'onpowersavechange':
                return this.onPowerSaveChange(callback);
            case 'providerchange':
            case 'onproviderchange':
                return this.onProviderChange(callback);
            default:
                return NativeModule_1.NativeBridgeResolver.addListener(event, callback);
        }
    }
    /**
     * Requests device runtime location or motion permissions.
     * Returns AuthorizationStatus: 2 (DENIED), 3 (ALWAYS), 4 (WHEN_IN_USE).
     */
    static async requestPermission(permission) {
        return NativeModule_1.NativeBridgeResolver.requestPermission(permission);
    }
    /**
     * Requests temporary full high-accuracy GPS authorization (Android 12+ / iOS 14+).
     */
    static async requestTemporaryFullAccuracy(purpose = 'Tracking') {
        return NativeModule_1.NativeBridgeResolver.requestTemporaryFullAccuracy(purpose);
    }
    /**
     * Registers a headless JS task to process location events in the background
     * when the app is completely terminated (swipe-killed).
     */
    static registerHeadlessTask(task) {
        react_native_1.AppRegistry.registerHeadlessTask(HEADLESS_TASK_KEY, () => async (eventData) => {
            try {
                await task(eventData);
            }
            catch (err) {
                console.error('[PathTracker HeadlessTask] Error:', err);
            }
        });
    }
}
PathTracker.Event = exports.Event;
// Authorization Status Constants
PathTracker.AUTHORIZATION_STATUS_NOT_DETERMINED = 0;
PathTracker.AUTHORIZATION_STATUS_RESTRICTED = 1;
PathTracker.AUTHORIZATION_STATUS_DENIED = 2;
PathTracker.AUTHORIZATION_STATUS_ALWAYS = 3;
PathTracker.AUTHORIZATION_STATUS_WHEN_IN_USE = 4;
// Accuracy Authorization Constants
PathTracker.ACCURACY_AUTHORIZATION_FULL = 0;
PathTracker.ACCURACY_AUTHORIZATION_REDUCED = 1;
exports.default = PathTracker;
//# sourceMappingURL=index.js.map