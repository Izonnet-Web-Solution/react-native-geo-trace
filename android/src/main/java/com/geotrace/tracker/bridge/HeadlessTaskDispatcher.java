package com.geotrace.tracker.bridge;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import com.facebook.react.HeadlessJsTaskService;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.WritableNativeMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.geotrace.tracker.event.TrackerEventDispatcher;
import com.geotrace.tracker.event.TrackerEvents;
import com.geotrace.tracker.service.LocationProviderManager;
import com.geotrace.tracker.storage.LocationRecord;

/**
 * Intelligent event router coordinating real-time UI updates (via RCTDeviceEventEmitter)
 * when app is in the foreground, and headless JavaScript execution (via PathTrackerHeadlessTaskService)
 * when app is in the background or killed.
 */
public final class HeadlessTaskDispatcher implements TrackerEventDispatcher {
    private static final String TAG = "HeadlessDispatcher";

    private static volatile HeadlessTaskDispatcher instance;
    @Nullable
    private ReactApplicationContext reactContext;
    @Nullable
    private Context applicationContext;

    static {
        TrackerEvents.setDispatcher(getInstance());
    }

    private HeadlessTaskDispatcher() {
    }

    public static HeadlessTaskDispatcher getInstance() {
        if (instance == null) {
            synchronized (HeadlessTaskDispatcher.class) {
                if (instance == null) {
                    instance = new HeadlessTaskDispatcher();
                    TrackerEvents.setDispatcher(instance);
                }
            }
        }
        return instance;
    }

    public synchronized void setReactContext(@Nullable ReactApplicationContext reactContext) {
        this.reactContext = reactContext;
        if (reactContext != null) {
            this.applicationContext = reactContext.getApplicationContext();
        }
    }

    public synchronized void setApplicationContext(@Nullable Context context) {
        if (context != null) {
            this.applicationContext = context.getApplicationContext();
        }
    }

    public synchronized boolean hasActiveReactInstance() {
        return this.reactContext != null && this.reactContext.hasActiveReactInstance();
    }

    /**
     * Dispatches a newly accepted location point.
     * If UI is active -> sends directly to onLocation listener via RCTDeviceEventEmitter.
     * If app is killed -> invokes PathTrackerHeadlessTaskService.
     */
    public void dispatchLocation(@NonNull Context context, @NonNull LocationRecord record) {
        setApplicationContext(context);
        if (hasActiveReactInstance()) {
            WritableMap payload = MapConverter.locationRecordToMap(record);
            sendEventToJs("onLocation", payload);
            sendEventToJs("location", payload);
        } else {
            // App is killed or in background: launch HeadlessJsTaskService
            try {
                Intent headlessIntent = new Intent(context, PathTrackerHeadlessTaskService.class);
                Bundle bundle = MapConverter.jsonToBundle(record.getJsonObject());
                bundle.putString("event", "location");
                headlessIntent.putExtras(bundle);

                HeadlessJsTaskService.acquireWakeLockNow(context);
                context.startService(headlessIntent);
                Log.d(TAG, "Dispatched location fix to PathTrackerHeadlessTaskService");
            } catch (Exception e) {
                Log.w(TAG, "Failed to start headless task: " + e.getMessage());
            }
        }
    }

    /**
     * Dispatches motion state changes (stationary vs moving).
     * If UI is active -> sends directly to onMotionChange listener via RCTDeviceEventEmitter.
     * If app is killed -> invokes PathTrackerHeadlessTaskService.
     */
    public void dispatchMotionChange(boolean isMoving, @Nullable LocationRecord record) {
        if (hasActiveReactInstance()) {
            WritableMap map = new WritableNativeMap();
            map.putBoolean("isMoving", isMoving);
            map.putMap("location", MapConverter.locationRecordToMap(record));
            sendEventToJs("onMotionChange", map);
            sendEventToJs("motionchange", map);
        } else if (this.applicationContext != null) {
            try {
                Intent headlessIntent = new Intent(this.applicationContext, PathTrackerHeadlessTaskService.class);
                Bundle bundle = new Bundle();
                bundle.putString("event", "motionchange");
                bundle.putBoolean("isMoving", isMoving);
                if (record != null) {
                    bundle.putBundle("location", MapConverter.jsonToBundle(record.getJsonObject()));
                }
                headlessIntent.putExtras(bundle);

                HeadlessJsTaskService.acquireWakeLockNow(this.applicationContext);
                this.applicationContext.startService(headlessIntent);
                Log.d(TAG, "Dispatched motion change to PathTrackerHeadlessTaskService (isMoving=" + isMoving + ")");
            } catch (Exception e) {
                Log.w(TAG, "Failed to start headless task for motion change: " + e.getMessage());
            }
        }
    }

    /**
     * Dispatches geofence transition events.
     * If UI is active -> sends directly to onGeofence listener via RCTDeviceEventEmitter.
     * If app is killed -> invokes PathTrackerHeadlessTaskService.
     */
    public void dispatchGeofence(String identifier, String action, @Nullable LocationRecord record) {
        double timestamp = record != null ? (double) record.getTimestamp() : (double) System.currentTimeMillis();
        org.json.JSONObject recordJson = record != null ? record.getJsonObject() : null;
        org.json.JSONObject extrasJson = recordJson != null ? recordJson.optJSONObject("extras") : null;

        if (hasActiveReactInstance()) {
            WritableMap map = new WritableNativeMap();
            map.putString("identifier", identifier);
            map.putString("action", action);
            map.putMap("location", MapConverter.locationRecordToMap(record));
            map.putDouble("timestamp", timestamp);
            if (extrasJson != null) {
                map.putMap("extras", MapConverter.toWritableMap(extrasJson));
            }
            sendEventToJs("onGeofence", map);
            sendEventToJs("geofence", map);
        } else if (this.applicationContext != null) {
            try {
                Intent headlessIntent = new Intent(this.applicationContext, PathTrackerHeadlessTaskService.class);
                Bundle bundle = new Bundle();
                bundle.putString("event", "geofence");
                bundle.putString("identifier", identifier);
                bundle.putString("action", action);
                bundle.putDouble("timestamp", timestamp);
                if (recordJson != null) {
                    bundle.putBundle("location", MapConverter.jsonToBundle(recordJson));
                }
                if (extrasJson != null) {
                    bundle.putBundle("extras", MapConverter.jsonToBundle(extrasJson));
                }
                headlessIntent.putExtras(bundle);

                HeadlessJsTaskService.acquireWakeLockNow(this.applicationContext);
                this.applicationContext.startService(headlessIntent);
                Log.d(TAG, "Dispatched geofence to PathTrackerHeadlessTaskService (" + identifier + ": " + action + ")");
            } catch (Exception e) {
                Log.w(TAG, "Failed to start headless task for geofence: " + e.getMessage());
            }
        }
    }

    /**
     * Dispatches sync queue progress.
     */
    public void dispatchSyncStatus(int pendingCount, int uploadedCount) {
        dispatchSyncStatus(pendingCount, uploadedCount, true, null);
    }

    public void dispatchSyncStatus(int pendingCount, int uploadedCount, boolean success, @Nullable String message) {
        if (hasActiveReactInstance()) {
            WritableMap map = new WritableNativeMap();
            map.putInt("pending", pendingCount);
            map.putInt("synced", uploadedCount);
            map.putBoolean("success", success);
            if (message != null) {
                map.putString("message", message);
            }
            sendEventToJs("onSyncStatus", map);
            sendEventToJs("http", map);
        }
    }

    /**
     * Dispatches OS power save mode transitions.
     */
    public void dispatchPowerSaveChange(boolean isPowerSaveMode) {
        if (hasActiveReactInstance()) {
            WritableMap map = new WritableNativeMap();
            map.putBoolean("isPowerSaveMode", isPowerSaveMode);
            sendEventToJs("onPowerSaveChange", map);
            sendEventToJs("powersavechange", map);
        }
    }

    /**
     * Dispatches location provider state transitions (e.g. GPS toggled on/off, Airplane mode toggled).
     * If UI is active -> sends directly to onProviderChange listener via RCTDeviceEventEmitter.
     * If app is killed -> invokes PathTrackerHeadlessTaskService with event 'providerchange'.
     */
    public void dispatchProviderChange(@NonNull LocationProviderManager.ProviderState state) {
        if (hasActiveReactInstance()) {
            WritableMap map = Arguments.makeNativeMap(state.toMap());
            sendEventToJs("onProviderChange", map);
            sendEventToJs("providerchange", map);
        } else if (this.applicationContext != null) {
            try {
                Intent headlessIntent = new Intent(this.applicationContext, PathTrackerHeadlessTaskService.class);
                Bundle bundle = new Bundle();
                bundle.putString("event", "providerchange");
                bundle.putBoolean("enabled", state.enabled);
                bundle.putBoolean("gps", state.gps);
                bundle.putBoolean("network", state.network);
                bundle.putInt("status", state.status);
                bundle.putInt("accuracyAuthorization", state.accuracyAuthorization);
                bundle.putBoolean("airplane", state.airplane);
                headlessIntent.putExtras(bundle);

                HeadlessJsTaskService.acquireWakeLockNow(this.applicationContext);
                this.applicationContext.startService(headlessIntent);
                Log.d(TAG, "Dispatched providerchange to PathTrackerHeadlessTaskService: " + state);
            } catch (Exception e) {
                Log.w(TAG, "Failed to start headless task for providerchange: " + e.getMessage());
            }
        }
    }

    private synchronized void sendEventToJs(String eventName, @Nullable Object params) {
        if (this.reactContext != null && this.reactContext.hasActiveReactInstance()) {
            try {
                this.reactContext
                        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                        .emit(eventName, params);
            } catch (Exception e) {
                Log.w(TAG, "Error emitting event " + eventName + ": " + e.getMessage());
            }
        }
    }
}
