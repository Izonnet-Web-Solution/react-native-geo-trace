"use strict";
/**
 * DeviceSettings API Facade
 * Provides access to Android OEM Power Managers (Asus, Xiaomi, Samsung, Huawei, etc.)
 * and system battery optimization whitelists.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceSettings = void 0;
const NativeModule_1 = require("./NativeModule");
class DeviceSettings {
    /**
     * Returns true if the device is currently ignoring battery optimizations for this app.
     */
    static async isIgnoringBatteryOptimizations() {
        return NativeModule_1.NativeBridgeResolver.isIgnoringBatteryOptimizations();
    }
    /**
     * Probes OEM settings for the specified action and returns a DeviceSettingsRequest with prompt history.
     */
    static async request(action) {
        const raw = await NativeModule_1.NativeBridgeResolver.requestSettings(action);
        return {
            action,
            manufacturer: raw.manufacturer,
            model: raw.model,
            version: raw.version,
            seen: Boolean(raw.seen),
            lastSeenAt: Number(raw.lastSeenAt || 0),
        };
    }
    /**
     * Checks whether the device supports the system Battery Optimizations settings screen
     * and returns a DeviceSettingsRequest with prompt history (seen, lastSeenAt).
     */
    static async showIgnoreBatteryOptimizations() {
        return this.request('IGNORE_BATTERY_OPTIMIZATIONS');
    }
    /**
     * Checks whether the device has a vendor-specific Power Manager / Auto-Start activity
     * (e.g. Asus Mobile Manager, Xiaomi AutoStart, Samsung Device Care, Huawei Startup Manager)
     * and returns a DeviceSettingsRequest with prompt history.
     */
    static async showPowerManager() {
        return this.request('POWER_MANAGER');
    }
    /**
     * Launches the actual settings screen represented by the provided DeviceSettingsRequest or action string.
     * Updates lastSeenAt timestamp so the user is not nagged repeatedly.
     */
    static async show(request) {
        if (!request) {
            return false;
        }
        const action = typeof request === 'string' ? request : request.action;
        if (!action) {
            return false;
        }
        return NativeModule_1.NativeBridgeResolver.showSettings(action);
    }
    /**
     * Returns true if the device is currently operating in Power Save / Battery Saver mode.
     */
    static async isPowerSaveMode() {
        return NativeModule_1.NativeBridgeResolver.isPowerSaveMode();
    }
    /**
     * Fetches hardware and OS metadata for the current device.
     */
    static async getDeviceInfo() {
        return NativeModule_1.NativeBridgeResolver.getDeviceInfo();
    }
}
exports.DeviceSettings = DeviceSettings;
//# sourceMappingURL=DeviceSettings.js.map