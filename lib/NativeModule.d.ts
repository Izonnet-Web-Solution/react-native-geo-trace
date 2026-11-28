/**
 * NativeModule Bridge for PathTracker.
 * Direct bridge to Android / iOS NativeModule with zero mock fallback overhead.
 */
import { TrackerConfig, TrackerState, LocationPoint, LocationQuery, CurrentPositionOptions, GeofenceZone, Subscription, MotionChangeEvent, GeofenceEvent, SyncStatusEvent, PowerSaveChangeEvent, DeviceInfo, ProviderChangeEvent, LicenseStatus } from './types';
export declare class NativeBridgeResolver {
    static ready(config: TrackerConfig): Promise<TrackerState>;
    static setConfig(config: TrackerConfig): Promise<TrackerState>;
    static start(): Promise<TrackerState>;
    static stop(): Promise<TrackerState>;
    static changePace(isMoving: boolean): Promise<TrackerState>;
    static getCurrentPosition(options?: CurrentPositionOptions): Promise<LocationPoint>;
    static sync(): Promise<{
        success: boolean;
        uploadedCount: number;
        remainingCount?: number;
    }>;
    static resetOdometer(): Promise<void>;
    static getOdometer(): Promise<number>;
    static setOdometer(value: number): Promise<number>;
    static getPendingCount(): Promise<number>;
    static getCount(): Promise<number>;
    static getLocations(query?: LocationQuery): Promise<LocationPoint[]>;
    static destroyLocations(): Promise<boolean>;
    static destroyLocation(uuid: string): Promise<boolean>;
    static addGeofence(geofence: GeofenceZone): Promise<boolean>;
    static removeGeofence(identifier: string): Promise<boolean>;
    static removeGeofences(): Promise<boolean>;
    static getGeofences(): Promise<GeofenceZone[]>;
    static getState(): Promise<TrackerState>;
    static getLicenseStatus(): Promise<LicenseStatus>;
    static onLocation(cb: (location: LocationPoint) => void): Subscription;
    static onMotionChange(cb: (event: MotionChangeEvent) => void): Subscription;
    static onGeofence(cb: (event: GeofenceEvent) => void): Subscription;
    static onSyncStatus(cb: (status: SyncStatusEvent) => void): Subscription;
    static onPowerSaveChange(cb: (event: PowerSaveChangeEvent) => void): Subscription;
    static onProviderChange(cb: (event: ProviderChangeEvent) => void): Subscription;
    static getProviderState(): Promise<ProviderChangeEvent>;
    static requestLocationSettings(): Promise<boolean>;
    static addListener(eventName: string, cb: (...args: any[]) => void): Subscription;
    static requestPermission(permission?: 'location' | 'motion'): Promise<number>;
    static requestTemporaryFullAccuracy(purpose?: string): Promise<number>;
    static isIgnoringBatteryOptimizations(): Promise<boolean>;
    static isPowerSaveMode(): Promise<boolean>;
    static requestSettings(action: 'IGNORE_BATTERY_OPTIMIZATIONS' | 'POWER_MANAGER'): Promise<any>;
    static showSettings(action: 'IGNORE_BATTERY_OPTIMIZATIONS' | 'POWER_MANAGER'): Promise<boolean>;
    static getDeviceInfo(): Promise<DeviceInfo>;
}
//# sourceMappingURL=NativeModule.d.ts.map