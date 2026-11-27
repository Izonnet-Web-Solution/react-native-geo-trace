/**
 * DeviceSettings API Facade
 * Provides access to Android OEM Power Managers (Asus, Xiaomi, Samsung, Huawei, etc.)
 * and system battery optimization whitelists.
 */
import { DeviceInfo, DeviceSettingsRequest, DeviceSettingsAction } from './types';
export declare class DeviceSettings {
    /**
     * Returns true if the device is currently ignoring battery optimizations for this app.
     */
    static isIgnoringBatteryOptimizations(): Promise<boolean>;
    /**
     * Probes OEM settings for the specified action and returns a DeviceSettingsRequest with prompt history.
     */
    static request(action: DeviceSettingsAction): Promise<DeviceSettingsRequest>;
    /**
     * Checks whether the device supports the system Battery Optimizations settings screen
     * and returns a DeviceSettingsRequest with prompt history (seen, lastSeenAt).
     */
    static showIgnoreBatteryOptimizations(): Promise<DeviceSettingsRequest>;
    /**
     * Checks whether the device has a vendor-specific Power Manager / Auto-Start activity
     * (e.g. Asus Mobile Manager, Xiaomi AutoStart, Samsung Device Care, Huawei Startup Manager)
     * and returns a DeviceSettingsRequest with prompt history.
     */
    static showPowerManager(): Promise<DeviceSettingsRequest>;
    /**
     * Launches the actual settings screen represented by the provided DeviceSettingsRequest or action string.
     * Updates lastSeenAt timestamp so the user is not nagged repeatedly.
     */
    static show(request: DeviceSettingsRequest | {
        action: DeviceSettingsAction;
    } | DeviceSettingsAction): Promise<boolean>;
    /**
     * Returns true if the device is currently operating in Power Save / Battery Saver mode.
     */
    static isPowerSaveMode(): Promise<boolean>;
    /**
     * Fetches hardware and OS metadata for the current device.
     */
    static getDeviceInfo(): Promise<DeviceInfo>;
}
//# sourceMappingURL=DeviceSettings.d.ts.map