"use strict";
/**
 * NativeModule Bridge for PathTracker.
 * Direct bridge to Android / iOS NativeModule with zero mock fallback overhead.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.NativeBridgeResolver = void 0;
const react_native_1 = require("react-native");
function getNativeModule() {
    const mod = react_native_1.NativeModules.CustomPathTrackerModule;
    if (!mod) {
        if (react_native_1.Platform.OS === 'ios') {
            console.warn('[PathTracker] iOS native engine is not yet available.');
            return null;
        }
        throw new Error('PathTracker: NativeModule is not available. Ensure that the package is properly linked in your project.');
    }
    return mod;
}
let cachedEmitter = null;
function getEmitter() {
    const mod = react_native_1.NativeModules.CustomPathTrackerModule;
    if (!cachedEmitter && mod) {
        cachedEmitter = new react_native_1.NativeEventEmitter(mod);
    }
    return cachedEmitter;
}
class NativeBridgeResolver {
    static async ready(config) {
        const mod = getNativeModule();
        if (!mod) {
            return {
                enabled: false,
                isMoving: false,
                odometer: 0,
                trackingMode: 'LOCATION',
                pendingSyncCount: 0,
            };
        }
        return await mod.ready(config);
    }
    static async setConfig(config) {
        const mod = getNativeModule();
        if (!mod) {
            return {
                enabled: false,
                isMoving: false,
                odometer: 0,
                trackingMode: 'LOCATION',
                pendingSyncCount: 0,
            };
        }
        return await mod.setConfig(config);
    }
    static async start() {
        const mod = getNativeModule();
        if (!mod) {
            return {
                enabled: false,
                isMoving: false,
                odometer: 0,
                trackingMode: 'LOCATION',
                pendingSyncCount: 0,
            };
        }
        return await mod.start();
    }
    static async stop() {
        const mod = getNativeModule();
        if (!mod) {
            return {
                enabled: false,
                isMoving: false,
                odometer: 0,
                trackingMode: 'LOCATION',
                pendingSyncCount: 0,
            };
        }
        return await mod.stop();
    }
    static async changePace(isMoving) {
        const mod = getNativeModule();
        if (!mod) {
            return {
                enabled: false,
                isMoving,
                odometer: 0,
                trackingMode: 'LOCATION',
                pendingSyncCount: 0,
            };
        }
        return await mod.changePace(isMoving);
    }
    static async getCurrentPosition(options) {
        const mod = getNativeModule();
        if (!mod) {
            throw new Error('PathTracker: Cannot get position. NativeModule unavailable.');
        }
        return await mod.getCurrentPosition(options || {});
    }
    static async sync() {
        const mod = getNativeModule();
        if (!mod) {
            return { success: false, uploadedCount: 0 };
        }
        return await mod.sync();
    }
    static async resetOdometer() {
        const mod = getNativeModule();
        if (mod) {
            await mod.resetOdometer();
        }
    }
    static async getOdometer() {
        const mod = getNativeModule();
        if (!mod) {
            return 0;
        }
        return await mod.getOdometer();
    }
    static async setOdometer(value) {
        const mod = getNativeModule();
        if (!mod) {
            return value;
        }
        return await mod.setOdometer(value);
    }
    static async getPendingCount() {
        const mod = getNativeModule();
        if (!mod) {
            return 0;
        }
        return await mod.getPendingCount();
    }
    static async getCount() {
        const mod = getNativeModule();
        if (!mod) {
            return 0;
        }
        return await mod.getCount();
    }
    static async getLocations(query) {
        const mod = getNativeModule();
        if (!mod) {
            return [];
        }
        return await mod.getLocations(query || {});
    }
    static async destroyLocations() {
        const mod = getNativeModule();
        if (!mod) {
            return false;
        }
        return await mod.destroyLocations();
    }
    static async destroyLocation(uuid) {
        const mod = getNativeModule();
        if (!mod) {
            return false;
        }
        return await mod.destroyLocation(uuid);
    }
    static async addGeofence(geofence) {
        const mod = getNativeModule();
        if (!mod) {
            return false;
        }
        return await mod.addGeofence(geofence);
    }
    static async removeGeofence(identifier) {
        const mod = getNativeModule();
        if (!mod) {
            return false;
        }
        return await mod.removeGeofence(identifier);
    }
    static async removeGeofences() {
        const mod = getNativeModule();
        if (!mod) {
            return false;
        }
        return await mod.removeGeofences();
    }
    static async getGeofences() {
        const mod = getNativeModule();
        if (!mod) {
            return [];
        }
        return await mod.getGeofences();
    }
    static async getState() {
        const mod = getNativeModule();
        if (!mod) {
            return {
                enabled: false,
                isMoving: false,
                odometer: 0,
                trackingMode: 'LOCATION',
                pendingSyncCount: 0,
            };
        }
        return await mod.getState();
    }
    static async getLicenseStatus() {
        const mod = getNativeModule();
        if (!mod || !mod.getLicenseStatus) {
            return {
                isValid: false,
                status: 'MISSING',
                entitlements: ['core'],
                errorMessage: 'Native module unavailable',
            };
        }
        return await mod.getLicenseStatus();
    }
    // --- Event Subscriptions ---
    static onLocation(cb) {
        const emitter = getEmitter();
        if (!emitter) {
            return { remove: () => { } };
        }
        const sub = emitter.addListener('onLocation', (data) => cb(data));
        return { remove: () => sub.remove() };
    }
    static onMotionChange(cb) {
        const emitter = getEmitter();
        if (!emitter) {
            return { remove: () => { } };
        }
        const sub = emitter.addListener('onMotionChange', (data) => cb(data));
        return { remove: () => sub.remove() };
    }
    static onGeofence(cb) {
        const emitter = getEmitter();
        if (!emitter) {
            return { remove: () => { } };
        }
        const sub = emitter.addListener('onGeofence', (data) => cb(data));
        return { remove: () => sub.remove() };
    }
    static onSyncStatus(cb) {
        const emitter = getEmitter();
        if (!emitter) {
            return { remove: () => { } };
        }
        const sub = emitter.addListener('onSyncStatus', (data) => cb(data));
        return { remove: () => sub.remove() };
    }
    static onPowerSaveChange(cb) {
        const emitter = getEmitter();
        if (!emitter) {
            return { remove: () => { } };
        }
        const sub = emitter.addListener('onPowerSaveChange', (data) => cb(data));
        return { remove: () => sub.remove() };
    }
    static onProviderChange(cb) {
        const emitter = getEmitter();
        if (!emitter) {
            return { remove: () => { } };
        }
        const sub = emitter.addListener('onProviderChange', (data) => cb(data));
        return { remove: () => sub.remove() };
    }
    static async getProviderState() {
        const mod = getNativeModule();
        if (!mod) {
            return {
                enabled: false,
                status: 2,
                network: false,
                gps: false,
                accuracyAuthorization: 1,
            };
        }
        return await mod.getProviderState();
    }
    static async requestLocationSettings() {
        const mod = getNativeModule();
        if (!mod) {
            return false;
        }
        if (typeof mod.requestLocationSettings === 'function') {
            return await mod.requestLocationSettings();
        }
        if (react_native_1.Platform.OS === 'android' && typeof mod.showSettings === 'function') {
            return await mod.showSettings({ action: 'locationsettings' });
        }
        return false;
    }
    static addListener(eventName, cb) {
        const emitter = getEmitter();
        if (!emitter) {
            return { remove: () => { } };
        }
        const sub = emitter.addListener(eventName, (data) => cb(data));
        return { remove: () => sub.remove() };
    }
    static async requestPermission(permission) {
        const mod = getNativeModule();
        if (mod && typeof mod.requestPermission === 'function') {
            try {
                const status = await mod.requestPermission(permission || null);
                if (typeof status === 'number') {
                    return status;
                }
            }
            catch (e) {
                if (e && e.code === 'PERMISSION_DENIED') {
                    return 2;
                }
                if (e && typeof e.code === 'string' && /^\d+$/.test(e.code)) {
                    return Number(e.code);
                }
                if (react_native_1.Platform.OS !== 'android') {
                    return 2;
                }
            }
        }
        if (react_native_1.Platform.OS !== 'android') {
            return 2;
        }
        try {
            const { PermissionsAndroid } = require('react-native');
            const perms = [
                PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
            ];
            if (Number(react_native_1.Platform.Version) >= 29) {
                perms.push(PermissionsAndroid.PERMISSIONS.ACTIVITY_RECOGNITION);
            }
            if (Number(react_native_1.Platform.Version) >= 33) {
                perms.push('android.permission.POST_NOTIFICATIONS');
            }
            const granted = await PermissionsAndroid.requestMultiple(perms);
            const fineGranted = granted[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED;
            const coarseGranted = granted[PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED;
            if (!fineGranted && !coarseGranted) {
                return 2; // AUTHORIZATION_STATUS_DENIED
            }
            if (Number(react_native_1.Platform.Version) >= 29) {
                const bgGranted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION);
                return bgGranted === PermissionsAndroid.RESULTS.GRANTED ? 3 : 4; // ALWAYS vs WHEN_IN_USE
            }
            return 3; // ALWAYS
        }
        catch {
            return 2; // DENIED
        }
    }
    static async requestTemporaryFullAccuracy(purpose = 'Tracking') {
        const mod = getNativeModule();
        if (mod && typeof mod.requestTemporaryFullAccuracy === 'function') {
            return await mod.requestTemporaryFullAccuracy(purpose);
        }
        return 0; // FULL
    }
    // --- Device & Battery Settings Methods ---
    static async isIgnoringBatteryOptimizations() {
        const mod = getNativeModule();
        if (react_native_1.Platform.OS !== 'android' || !mod) {
            return true;
        }
        return await mod.isIgnoringBatteryOptimizations();
    }
    static async isPowerSaveMode() {
        const mod = getNativeModule();
        if (!mod) {
            return false;
        }
        return await mod.isPowerSaveMode();
    }
    static async requestSettings(action) {
        const mod = getNativeModule();
        if (react_native_1.Platform.OS !== 'android' || !mod) {
            throw new Error(`DeviceSettings are only available on Android. (Platform is ${react_native_1.Platform.OS})`);
        }
        return await mod.requestSettings({ action });
    }
    static async showSettings(action) {
        const mod = getNativeModule();
        if (react_native_1.Platform.OS !== 'android' || !mod) {
            return false;
        }
        return await mod.showSettings({ action });
    }
    static async getDeviceInfo() {
        const mod = getNativeModule();
        if (!mod) {
            return {
                model: 'Generic',
                manufacturer: 'Generic',
                version: '1.0',
                platform: react_native_1.Platform.OS,
            };
        }
        return await mod.getDeviceInfo();
    }
}
exports.NativeBridgeResolver = NativeBridgeResolver;
//# sourceMappingURL=NativeModule.js.map