package com.geotrace.tracker.bridge;

import android.app.Activity;
import android.location.Location;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.ReadableMapKeySetIterator;
import com.facebook.react.bridge.ReadableType;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.WritableNativeArray;
import com.facebook.react.bridge.WritableNativeMap;
import com.facebook.react.module.annotations.ReactModule;
import com.geotrace.tracker.config.TrackerSettings;
import com.geotrace.tracker.license.LicenseManager;
import com.geotrace.tracker.license.LicenseResult;
import com.geotrace.tracker.filter.Odometer;
import com.geotrace.tracker.permission.BackgroundPermissionRationale;
import com.geotrace.tracker.permission.PermissionCallback;
import com.geotrace.tracker.permission.PermissionConstants;
import com.geotrace.tracker.permission.PermissionManager;
import com.geotrace.tracker.service.CustomGeofenceManager;
import com.geotrace.tracker.service.FusedLocationEngine;
import com.geotrace.tracker.service.LocationForegroundService;
import com.geotrace.tracker.service.LocationProviderManager;
import com.geotrace.tracker.storage.DataStore;
import com.geotrace.tracker.storage.LocationRecord;
import com.geotrace.tracker.device.DeviceInfo;
import com.geotrace.tracker.device.DeviceSettings;
import com.geotrace.tracker.device.DeviceSettingsRequest;
import com.geotrace.tracker.sync.HttpSyncEngine;
import com.geotrace.tracker.sync.SyncConfig;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * React Native NativeModule bridge exposing the high-precision background path
 * tracker engine
 * to JavaScript. Implements public methods invoked by PathTracker.ts.
 */
@ReactModule(name = PathTrackerModule.NAME)
public final class PathTrackerModule extends ReactContextBaseJavaModule {
    public static final String NAME = "CustomPathTrackerModule";

    public PathTrackerModule(ReactApplicationContext reactContext) {
        super(reactContext);
        HeadlessTaskDispatcher.getInstance().setReactContext(reactContext);
    }

    @NonNull
    @Override
    public String getName() {
        return NAME;
    }

    @Override
    public void initialize() {
        super.initialize();
        ReactApplicationContext reactContext = getReactApplicationContext();
        HeadlessTaskDispatcher.getInstance().setReactContext(reactContext);
        LocationProviderManager.getInstance().startMonitoring(reactContext);

        reactContext.addLifecycleEventListener(new com.facebook.react.bridge.LifecycleEventListener() {
            @Override
            public void onHostResume() {
                Activity act = getCurrentActivity();
                if (act != null) {
                    LicenseManager.setCurrentActivity(act);
                }
            }
            @Override
            public void onHostPause() {}
            @Override
            public void onHostDestroy() {}
        });

        Activity act = getCurrentActivity();
        if (act != null) {
            LicenseManager.setCurrentActivity(act);
        }
    }

    @Override
    public void invalidate() {
        super.invalidate();
        HeadlessTaskDispatcher.getInstance().setReactContext(null);
        LocationProviderManager.getInstance().stopMonitoring(getReactApplicationContext());
    }

    private void applyConfig(@Nullable ReadableMap config) {
        if (config == null) {
            return;
        }

        ReactApplicationContext context = getReactApplicationContext();
        TrackerSettings settings = TrackerSettings.getInstance(context);
        DataStore dataStore = DataStore.getInstance(context);
        SyncConfig syncConfig = dataStore.getSyncConfig();

        // Tracking parameters
        if (config.hasKey("distanceFilter") && !config.isNull("distanceFilter")) {
            settings.setDistanceFilter((float) config.getDouble("distanceFilter"));
        }
        if (config.hasKey("desiredAccuracy") && !config.isNull("desiredAccuracy")) {
            settings.setDesiredAccuracy(config.getString("desiredAccuracy"));
        }
        if (config.hasKey("stationaryRadius") && !config.isNull("stationaryRadius")) {
            settings.setStationaryRadius((float) config.getDouble("stationaryRadius"));
        }
        if (config.hasKey("stopTimeout") && !config.isNull("stopTimeout")) {
            long timeout = (long) config.getDouble("stopTimeout");
            // stopTimeout is specified in minutes (e.g. 5).
            // If passed as minutes (<= 60), convert to milliseconds.
            long timeoutMs = (timeout <= 60 && timeout > 0) ? (timeout * 60 * 1000L) : timeout;
            settings.setStopTimeout(timeoutMs);
        }
        if (config.hasKey("disableElasticity") && !config.isNull("disableElasticity")) {
            settings.setDisableElasticity(config.getBoolean("disableElasticity"));
        }
        if (config.hasKey("elasticityMultiplier") && !config.isNull("elasticityMultiplier")) {
            settings.setElasticityMultiplier((float) config.getDouble("elasticityMultiplier"));
        }
        if (config.hasKey("stopOnTerminate") && !config.isNull("stopOnTerminate")) {
            settings.setStopOnTerminate(config.getBoolean("stopOnTerminate"));
        }
        if (config.hasKey("startOnBoot") && !config.isNull("startOnBoot")) {
            settings.setStartOnBoot(config.getBoolean("startOnBoot"));
        }
        if (config.hasKey("notificationTitle") && !config.isNull("notificationTitle")) {
            settings.setNotificationTitle(config.getString("notificationTitle"));
        }
        if (config.hasKey("notificationText") && !config.isNull("notificationText")) {
            settings.setNotificationText(config.getString("notificationText"));
        }
        if (config.hasKey("debug") && !config.isNull("debug")) {
            settings.setDebug(config.getBoolean("debug"));
        }

        // HTTP sync parameters
        if (config.hasKey("url") && !config.isNull("url")) {
            syncConfig.setUrl(config.getString("url"));
        }
        if (config.hasKey("method") && !config.isNull("method")) {
            syncConfig.setMethod(config.getString("method"));
        }
        if (config.hasKey("httpRootProperty") && !config.isNull("httpRootProperty")) {
            syncConfig.setHttpRootProperty(config.getString("httpRootProperty"));
        }
        if (config.hasKey("autoSync") && !config.isNull("autoSync")) {
            syncConfig.setAutoSync(config.getBoolean("autoSync"));
        }
        if (config.hasKey("autoSyncThreshold") && !config.isNull("autoSyncThreshold")) {
            syncConfig.setAutoSyncThreshold(config.getInt("autoSyncThreshold"));
        }
        if (config.hasKey("batchSync") && !config.isNull("batchSync")) {
            syncConfig.setBatchSync(config.getBoolean("batchSync"));
        }
        if (config.hasKey("maxBatchSize") && !config.isNull("maxBatchSize")) {
            syncConfig.setMaxBatchSize(config.getInt("maxBatchSize"));
        } else if (config.hasKey("batchSize") && !config.isNull("batchSize")) {
            syncConfig.setMaxBatchSize(config.getInt("batchSize"));
        }
        if (config.hasKey("maxDaysToPersist") && !config.isNull("maxDaysToPersist")) {
            syncConfig.setMaxDaysToPersist(config.getInt("maxDaysToPersist"));
        }
        if (config.hasKey("maxRecordsToPersist") && !config.isNull("maxRecordsToPersist")) {
            syncConfig.setMaxRecordsToPersist(config.getInt("maxRecordsToPersist"));
        }
        if (config.hasKey("httpTimeout") && !config.isNull("httpTimeout")) {
            syncConfig.setHttpTimeout(config.getInt("httpTimeout"));
        }
        if (config.hasKey("headers") && !config.isNull("headers") && config.getMap("headers") != null) {
            syncConfig.setHeaders(readableMapToStringMap(config.getMap("headers")));
        }
        if (config.hasKey("params") && !config.isNull("params") && config.getMap("params") != null) {
            syncConfig.setParams(readableMapToStringMap(config.getMap("params")));
        }
        dataStore.updateSyncConfig(syncConfig);

        // Permission Configuration Parameters
        PermissionManager pm = PermissionManager.getInstance(context);
        if (config.hasKey("locationAuthorizationRequest")) {
            pm.setAuthorizationRequest(config.getString("locationAuthorizationRequest"));
        }
        if (config.hasKey("disableMotionActivityUpdates")) {
            pm.setDisableMotion(config.getBoolean("disableMotionActivityUpdates"));
        }
        if (config.hasKey("disableLocationAuthorizationAlert")) {
            settings.setDisableLocationAuthorizationAlert(config.getBoolean("disableLocationAuthorizationAlert"));
        }
        if (config.hasKey("backgroundPermissionRationale") && config.getMap("backgroundPermissionRationale") != null) {
            ReadableMap rMap = config.getMap("backgroundPermissionRationale");
            String rTitle = rMap.hasKey("title") ? rMap.getString("title") : null;
            String rMsg = rMap.hasKey("message") ? rMap.getString("message") : null;
            String rPos = rMap.hasKey("positiveAction") ? rMap.getString("positiveAction") : null;
            String rNeg = rMap.hasKey("negativeAction") ? rMap.getString("negativeAction") : null;
            pm.setRationale(new BackgroundPermissionRationale(rTitle, rMsg, rPos, rNeg));
        }

        // License Configuration Parameter
        if (config.hasKey("license") && !config.isNull("license")) {
            String licenseKey = config.getString("license");
            LicenseManager.getInstance(context).initialize(licenseKey);
        } else {
            LicenseManager.getInstance(context).showEvaluationToastIfNeeded(getCurrentActivity());
        }
    }

    /**
     * Initializes the tracker engine with developer configuration.
     */
    @ReactMethod
    public void ready(@Nullable ReadableMap config, final Promise promise) {
        try {
            applyConfig(config);
            ReactApplicationContext context = getReactApplicationContext();
            TrackerSettings settings = TrackerSettings.getInstance(context);

            // If tracking was previously enabled or configured to start immediately
            if (settings.isEnabled()) {
                if (LicenseManager.getInstance(context).isTrackingAuthorized()) {
                    LocationForegroundService.start(context);
                } else {
                    settings.setEnabled(false);
                }
            }

            promise.resolve(getStateMap());
        } catch (Exception e) {
            promise.reject("READY_ERROR", e.getMessage(), e);
        }
    }

    /**
     * Dynamically updates the runtime tracker configuration without restarting active tracking.
     */
    @ReactMethod
    public void setConfig(@Nullable ReadableMap config, final Promise promise) {
        try {
            applyConfig(config);
            ReactApplicationContext context = getReactApplicationContext();
            TrackerSettings settings = TrackerSettings.getInstance(context);
            if (settings.isEnabled() && !LicenseManager.getInstance(context).isTrackingAuthorized()) {
                settings.setEnabled(false);
                LocationForegroundService.stop(context);
            } else if (settings.isEnabled()) {
                LocationForegroundService activeService = LocationForegroundService.getActiveInstance();
                if (activeService != null) {
                    activeService.refreshTrackingConfiguration();
                }
            }
            promise.resolve(getStateMap());
        } catch (Exception e) {
            promise.reject("SET_CONFIG_ERROR", e.getMessage(), e);
        }
    }

    private boolean rejectIfUnauthorized(final Promise promise) {
        final ReactApplicationContext context = getReactApplicationContext();
        final LicenseManager licenseManager = LicenseManager.getInstance(context);
        if (!licenseManager.isTrackingAuthorized()) {
            LicenseResult licenseRes = licenseManager.getResult();
            String errMsg = licenseRes.getErrorMessage() != null
                    ? licenseRes.getErrorMessage()
                    : "License validation failed: Active commercial license required for production tracking";
            promise.reject("LICENSE_VALIDATION_FAILURE", errMsg);
            return true;
        }
        return false;
    }

    private void startTrackingEngine(@NonNull final ReactApplicationContext context, @NonNull final Promise promise) {
        TrackerSettings.getInstance(context).setEnabled(true);
        TrackerSettings.getInstance(context).setMoving(true);
        LocationForegroundService.start(context);
        promise.resolve(getStateMap());
    }

    private void startTrackingIfLocationReady(@NonNull final ReactApplicationContext context, @NonNull final Promise promise) {
        LocationProviderManager.ProviderState providerState =
                LocationProviderManager.getInstance().getCurrentState(context);
        if (providerState.enabled) {
            startTrackingEngine(context, promise);
            return;
        }

        boolean disableAlert = TrackerSettings.getInstance(context).isDisableLocationAuthorizationAlert();
        Activity currentActivity = getCurrentActivity();
        if (disableAlert || currentActivity == null || currentActivity.isFinishing() || currentActivity.isDestroyed()) {
            promise.reject("LOCATION_SERVICES_DISABLED",
                    "Location services are disabled on this device. Please turn on GPS/Location in Settings.");
            return;
        }

        PermissionManager.getInstance(context).requestLocationSettings(currentActivity, new PermissionCallback() {
            @Override
            public void onComplete(int status) {
                boolean nowEnabled = status == PermissionConstants.AUTHORIZATION_STATUS_ALWAYS
                        && LocationProviderManager.getInstance().getCurrentState(context).enabled;
                if (nowEnabled) {
                    startTrackingEngine(context, promise);
                } else {
                    promise.reject("LOCATION_SERVICES_DISABLED",
                            "Location services are disabled on this device. Please enable GPS to start tracking.");
                }
            }

            @Override
            public void onError(String code, String message) {
                String errMsg = (message != null && !message.trim().isEmpty())
                        ? message
                        : "Location services are disabled on this device. Please enable GPS to start tracking.";
                promise.reject("LOCATION_SERVICES_DISABLED", errMsg);
            }
        });
    }

    @ReactMethod
    public void start(final Promise promise) {
        try {
            if (rejectIfUnauthorized(promise)) {
                return;
            }
            final ReactApplicationContext context = getReactApplicationContext();

            final PermissionManager pm = PermissionManager.getInstance(context);

            if (pm.hasPermission(context)) {
                startTrackingIfLocationReady(context, promise);
                return;
            }

            Activity currentActivity = getCurrentActivity();
            if (currentActivity == null) {
                promise.reject("PERMISSION_DENIED", "Location permission not granted and Activity is null");
                return;
            }

            pm.requestPermission(currentActivity, null, new PermissionCallback() {
                @Override
                public void onComplete(int status) {
                    if (status == PermissionConstants.AUTHORIZATION_STATUS_ALWAYS ||
                        status == PermissionConstants.AUTHORIZATION_STATUS_WHEN_IN_USE) {
                        startTrackingIfLocationReady(context, promise);
                    } else {
                        promise.reject("PERMISSION_DENIED", "User denied required location permissions");
                    }
                }

                @Override
                public void onError(String code, String message) {
                    promise.reject(code, message);
                }
            });
        } catch (Exception e) {
            promise.reject("START_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void requestPermission(@Nullable final String permission, final Promise promise) {
        try {
            Activity currentActivity = getCurrentActivity();
            if (currentActivity == null) {
                promise.reject("ACTIVITY_NULL", "Cannot prompt permissions when Activity is null");
                return;
            }

            PermissionManager.getInstance(getReactApplicationContext())
                    .requestPermission(currentActivity, permission, new PermissionCallback() {
                        @Override
                        public void onComplete(int status) {
                            promise.resolve(status);
                        }

                        @Override
                        public void onError(String code, String message) {
                            promise.reject(code, message);
                        }
                    });
        } catch (Exception e) {
            promise.reject("PERMISSION_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void requestTemporaryFullAccuracy(final String purpose, final Promise promise) {
        try {
            Activity currentActivity = getCurrentActivity();
            if (currentActivity == null) {
                promise.reject("ACTIVITY_NULL", "Cannot prompt accuracy upgrade when Activity is null");
                return;
            }

            PermissionManager.getInstance(getReactApplicationContext())
                    .requestTemporaryFullAccuracy(currentActivity, purpose, new PermissionCallback() {
                        @Override
                        public void onComplete(int status) {
                            promise.resolve(status);
                        }

                        @Override
                        public void onError(String code, String message) {
                            promise.reject(code, message);
                        }
                    });
        } catch (Exception e) {
            promise.reject("ACCURACY_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void stop(final Promise promise) {
        try {
            ReactApplicationContext context = getReactApplicationContext();
            TrackerSettings.getInstance(context).setEnabled(false);
            LocationForegroundService.stop(context);
            promise.resolve(getStateMap());
        } catch (Exception e) {
            promise.reject("STOP_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void changePace(boolean isMoving, final Promise promise) {
        try {
            if (rejectIfUnauthorized(promise)) {
                return;
            }
            ReactApplicationContext context = getReactApplicationContext();
            TrackerSettings.getInstance(context).setMoving(isMoving);
            LocationForegroundService.changePace(context, isMoving);
            promise.resolve(getStateMap());
        } catch (Exception e) {
            promise.reject("CHANGE_PACE_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void getState(final Promise promise) {
        try {
            promise.resolve(getStateMap());
        } catch (Exception e) {
            promise.reject("GET_STATE_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void getCurrentPosition(@Nullable ReadableMap options, final Promise promise) {
        try {
            if (rejectIfUnauthorized(promise)) {
                return;
            }
            final ReactApplicationContext context = getReactApplicationContext();
            FusedLocationEngine engine = new FusedLocationEngine(context);

            long timeoutMs = 10000L;
            long maximumAgeMs = 10000L;
            boolean persist = true;
            Float desiredAccuracyMeters = null;
            org.json.JSONObject extrasJson = null;

            if (options != null) {
                if (options.hasKey("timeout") && !options.isNull("timeout")) {
                    double t = options.getDouble("timeout");
                    if (t <= 1000.0 && t > 0.0) {
                        t = t * 1000.0;
                    }
                    timeoutMs = (long) Math.max(1000.0, t);
                }
                if (options.hasKey("maximumAge") && !options.isNull("maximumAge")) {
                    double a = options.getDouble("maximumAge");
                    if (a <= 1000.0 && a > 0.0) {
                        a = a * 1000.0;
                    }
                    maximumAgeMs = (long) Math.max(0.0, a);
                }
                if (options.hasKey("desiredAccuracy") && !options.isNull("desiredAccuracy")) {
                    desiredAccuracyMeters = (float) Math.max(1.0, options.getDouble("desiredAccuracy"));
                }
                if (options.hasKey("persist") && !options.isNull("persist")) {
                    persist = options.getBoolean("persist");
                }
                if (options.hasKey("extras") && !options.isNull("extras") && options.getMap("extras") != null) {
                    extrasJson = MapConverter.toJson(options.getMap("extras"));
                }
            }

            final boolean shouldPersist = persist;
            final org.json.JSONObject finalExtras = extrasJson;
            engine.requestSingleUpdate(timeoutMs, maximumAgeMs, desiredAccuracyMeters, new FusedLocationEngine.SingleLocationCallback() {
                @Override
                public void onSuccess(Location location) {
                    Odometer odometer = Odometer.getInstance(context);
                    LocationRecord record = LocationRecord.create(
                            location,
                            odometer.getOdometer(),
                            odometer.getOdometerError(),
                            TrackerSettings.getInstance(context).isMoving(),
                            -1.0f,
                            false,
                            "unknown",
                            100,
                            finalExtras);
                    if (shouldPersist) {
                        DataStore.getInstance(context).persist(record, () -> {
                            promise.resolve(MapConverter.locationRecordToMap(record));
                        });
                    } else {
                        promise.resolve(MapConverter.locationRecordToMap(record));
                    }
                }

                @Override
                public void onError(String message) {
                    promise.reject("LOCATION_ERROR", message);
                }
            });
        } catch (Exception e) {
            promise.reject("GET_POSITION_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void getOdometer(final Promise promise) {
        try {
            double odo = Odometer.getInstance(getReactApplicationContext()).getOdometer();
            promise.resolve(odo);
        } catch (Exception e) {
            promise.reject("GET_ODOMETER_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void setOdometer(double value, final Promise promise) {
        try {
            Odometer.getInstance(getReactApplicationContext()).setOdometer(value);
            promise.resolve(value);
        } catch (Exception e) {
            promise.reject("SET_ODOMETER_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void resetOdometer(final Promise promise) {
        try {
            Odometer.getInstance(getReactApplicationContext()).reset();
            promise.resolve(0.0);
        } catch (Exception e) {
            promise.reject("RESET_ODOMETER_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void sync(final Promise promise) {
        try {
            if (rejectIfUnauthorized(promise)) {
                return;
            }
            ReactApplicationContext context = getReactApplicationContext();
            HttpSyncEngine.getInstance(context).flush(new HttpSyncEngine.SyncCallback() {
                @Override
                public void onSuccess(int count, int responseCode, String responseBody) {
                    int remaining = DataStore.getInstance(context).getPendingCount();
                    WritableMap result = new WritableNativeMap();
                    result.putBoolean("success", true);
                    result.putInt("uploadedCount", count);
                    result.putInt("remainingCount", remaining);
                    HeadlessTaskDispatcher.getInstance().dispatchSyncStatus(remaining, count);
                    promise.resolve(result);
                }

                @Override
                public void onError(String errorMessage, int responseCode, @Nullable Throwable error) {
                    promise.reject("SYNC_ERROR", errorMessage);
                }
            });
        } catch (Exception e) {
            promise.reject("SYNC_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void getPendingCount(final Promise promise) {
        try {
            int count = DataStore.getInstance(getReactApplicationContext()).getPendingCount();
            promise.resolve(count);
        } catch (Exception e) {
            promise.reject("GET_COUNT_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void getCount(final Promise promise) {
        try {
            int count = DataStore.getInstance(getReactApplicationContext()).getCount();
            promise.resolve(count);
        } catch (Exception e) {
            promise.reject("GET_COUNT_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void getLocations(@Nullable ReadableMap query, final Promise promise) {
        try {
            int limit = 500;
            String order = "ASC";
            if (query != null) {
                if (query.hasKey("limit")) {
                    limit = query.getInt("limit");
                }
                if (query.hasKey("order")) {
                    order = query.getString("order");
                }
            }
            List<LocationRecord> records = DataStore.getInstance(getReactApplicationContext()).getDao()
                    .getLocations(limit, order);
            WritableArray array = new WritableNativeArray();
            if (records != null) {
                for (LocationRecord record : records) {
                    array.pushMap(MapConverter.locationRecordToMap(record));
                }
            }
            promise.resolve(array);
        } catch (Exception e) {
            promise.reject("GET_LOCATIONS_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void destroyLocations(final Promise promise) {
        try {
            boolean success = DataStore.getInstance(getReactApplicationContext()).getDao().clear();
            promise.resolve(success);
        } catch (Exception e) {
            promise.reject("DESTROY_LOCATIONS_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void destroyLocation(String uuid, final Promise promise) {
        try {
            boolean success = DataStore.getInstance(getReactApplicationContext()).getDao().deleteByUuid(uuid);
            promise.resolve(success);
        } catch (Exception e) {
            promise.reject("DESTROY_LOCATION_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void addGeofence(@Nullable ReadableMap geofence, final Promise promise) {
        try {
            if (rejectIfUnauthorized(promise)) {
                return;
            }
            if (geofence == null) {
                promise.reject("INVALID_GEOFENCE", "Geofence configuration cannot be null");
                return;
            }
            String identifier = (geofence.hasKey("identifier") && !geofence.isNull("identifier"))
                    ? geofence.getString("identifier")
                    : null;
            if (identifier == null || identifier.trim().isEmpty()) {
                promise.reject("INVALID_GEOFENCE", "Geofence identifier cannot be empty");
                return;
            }
            if (!geofence.hasKey("latitude") || geofence.isNull("latitude")
                    || !geofence.hasKey("longitude") || geofence.isNull("longitude")
                    || !geofence.hasKey("radius") || geofence.isNull("radius")) {
                promise.reject("INVALID_GEOFENCE", "Geofence requires numeric latitude, longitude, and radius");
                return;
            }

            double latitude = geofence.getDouble("latitude");
            double longitude = geofence.getDouble("longitude");
            float radius = (float) geofence.getDouble("radius");
            boolean notifyOnEntry = !geofence.hasKey("notifyOnEntry") || geofence.isNull("notifyOnEntry") || geofence.getBoolean("notifyOnEntry");
            boolean notifyOnExit = !geofence.hasKey("notifyOnExit") || geofence.isNull("notifyOnExit") || geofence.getBoolean("notifyOnExit");
            boolean notifyOnDwell = geofence.hasKey("notifyOnDwell") && !geofence.isNull("notifyOnDwell") && geofence.getBoolean("notifyOnDwell");
            int loiteringDelay = (geofence.hasKey("loiteringDelay") && !geofence.isNull("loiteringDelay"))
                    ? (int) geofence.getDouble("loiteringDelay")
                    : CustomGeofenceManager.DEFAULT_LOITERING_DELAY_MS;
            String extrasJson = (geofence.hasKey("extras") && !geofence.isNull("extras") && geofence.getMap("extras") != null)
                    ? MapConverter.toJson(geofence.getMap("extras")).toString()
                    : null;

            CustomGeofenceManager.GeofenceZoneRecord record = new CustomGeofenceManager.GeofenceZoneRecord(
                    identifier.trim(),
                    latitude,
                    longitude,
                    radius,
                    notifyOnEntry,
                    notifyOnExit,
                    notifyOnDwell,
                    loiteringDelay,
                    extrasJson
            );

            CustomGeofenceManager.getInstance(getReactApplicationContext())
                    .addGeofence(record, new CustomGeofenceManager.GeofenceCallback() {
                        @Override
                        public void onSuccess() {
                            promise.resolve(true);
                        }

                        @Override
                        public void onError(@NonNull String code, @NonNull String message) {
                            promise.reject(code, message);
                        }
                    });
        } catch (Exception e) {
            promise.reject("ADD_GEOFENCE_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void removeGeofence(String identifier, final Promise promise) {
        try {
            CustomGeofenceManager.getInstance(getReactApplicationContext())
                    .removeGeofence(identifier, new CustomGeofenceManager.GeofenceCallback() {
                        @Override
                        public void onSuccess() {
                            promise.resolve(true);
                        }

                        @Override
                        public void onError(@NonNull String code, @NonNull String message) {
                            promise.reject(code, message);
                        }
                    });
        } catch (Exception e) {
            promise.reject("REMOVE_GEOFENCE_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void removeGeofences(final Promise promise) {
        try {
            CustomGeofenceManager.getInstance(getReactApplicationContext())
                    .removeAllGeofences(new CustomGeofenceManager.GeofenceCallback() {
                        @Override
                        public void onSuccess() {
                            promise.resolve(true);
                        }

                        @Override
                        public void onError(@NonNull String code, @NonNull String message) {
                            promise.reject(code, message);
                        }
                    });
        } catch (Exception e) {
            promise.reject("REMOVE_GEOFENCES_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void getGeofences(final Promise promise) {
        try {
            List<CustomGeofenceManager.GeofenceZoneRecord> zones =
                    CustomGeofenceManager.getInstance(getReactApplicationContext()).getGeofences();
            WritableArray array = Arguments.createArray();
            for (CustomGeofenceManager.GeofenceZoneRecord zone : zones) {
                WritableMap map = Arguments.createMap();
                map.putString("identifier", zone.identifier);
                map.putDouble("latitude", zone.latitude);
                map.putDouble("longitude", zone.longitude);
                map.putDouble("radius", (double) zone.radius);
                map.putBoolean("notifyOnEntry", zone.notifyOnEntry);
                map.putBoolean("notifyOnExit", zone.notifyOnExit);
                map.putBoolean("notifyOnDwell", zone.notifyOnDwell);
                map.putInt("loiteringDelay", zone.loiteringDelay);
                org.json.JSONObject extrasObj = zone.getExtrasObject();
                if (extrasObj != null) {
                    map.putMap("extras", MapConverter.toWritableMap(extrasObj));
                }
                array.pushMap(map);
            }
            promise.resolve(array);
        } catch (Exception e) {
            promise.reject("GET_GEOFENCES_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void isIgnoringBatteryOptimizations(final Promise promise) {
        try {
            boolean ignoring = DeviceSettings.getInstance().isIgnoringBatteryOptimizations(getReactApplicationContext());
            promise.resolve(ignoring);
        } catch (Exception e) {
            promise.reject("BATTERY_OPTIMIZATION_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void isPowerSaveMode(final Promise promise) {
        try {
            boolean powerSave = DeviceSettings.getInstance().isPowerSaveMode(getReactApplicationContext());
            promise.resolve(powerSave);
        } catch (Exception e) {
            promise.reject("POWER_SAVE_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void requestSettings(ReadableMap args, final Promise promise) {
        try {
            if (args == null || !args.hasKey("action")) {
                promise.reject("INVALID_ARGUMENT", "Action argument required ('IGNORE_BATTERY_OPTIMIZATIONS' or 'POWER_MANAGER')");
                return;
            }
            String action = args.getString("action");
            DeviceSettingsRequest request = DeviceSettings.getInstance().request(getReactApplicationContext(), action);
            if (request != null) {
                WritableMap map = Arguments.makeNativeMap(request.toMap());
                promise.resolve(map);
            } else {
                promise.reject("SETTINGS_SCREEN_NOT_FOUND", "No settings screen resolved for action: " + action + " on this device.");
            }
        } catch (Exception e) {
            promise.reject("REQUEST_SETTINGS_ERROR", e.getMessage(), e);
        }
    }

    private void promptLocationSettings(final Promise promise) {
        Activity activity = getCurrentActivity();
        if (activity == null || activity.isFinishing() || activity.isDestroyed()) {
            promise.reject("ACTIVITY_NULL", "Cannot prompt location settings when Activity is null");
            return;
        }
        PermissionManager.getInstance(getReactApplicationContext())
                .requestLocationSettings(activity, new PermissionCallback() {
                    @Override
                    public void onComplete(int status) {
                        promise.resolve(status == PermissionConstants.AUTHORIZATION_STATUS_ALWAYS);
                    }

                    @Override
                    public void onError(String code, String message) {
                        promise.reject(code, message);
                    }
                });
    }

    @ReactMethod
    public void requestLocationSettings(final Promise promise) {
        try {
            promptLocationSettings(promise);
        } catch (Exception e) {
            promise.reject("LOCATION_SETTINGS_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void showSettings(ReadableMap args, final Promise promise) {
        try {
            if (args == null || !args.hasKey("action")) {
                promise.reject("INVALID_ARGUMENT", "Action argument required ('IGNORE_BATTERY_OPTIMIZATIONS' or 'POWER_MANAGER')");
                return;
            }
            String action = args.getString("action");

            if ("locationsettings".equalsIgnoreCase(action)) {
                promptLocationSettings(promise);
                return;
            }

            boolean shown = DeviceSettings.getInstance().show(getReactApplicationContext(), action);
            if (shown) {
                promise.resolve(true);
            } else {
                promise.reject("SHOW_SETTINGS_FAILED", "Failed to launch settings screen for action: " + action);
            }
        } catch (Exception e) {
            promise.reject("SHOW_SETTINGS_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void getDeviceInfo(final Promise promise) {
        try {
            DeviceInfo info = DeviceInfo.getInstance(getReactApplicationContext());
            WritableMap map = Arguments.makeNativeMap(info.toMap());
            promise.resolve(map);
        } catch (Exception e) {
            promise.reject("DEVICE_INFO_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void getProviderState(final Promise promise) {
        try {
            LocationProviderManager.ProviderState state =
                    LocationProviderManager.getInstance().getCurrentState(getReactApplicationContext());
            WritableMap map = Arguments.makeNativeMap(state.toMap());
            promise.resolve(map);
        } catch (Exception e) {
            promise.reject("GET_PROVIDER_STATE_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void getLicenseStatus(final Promise promise) {
        try {
            promise.resolve(buildLicenseStatusMap(getReactApplicationContext()));
        } catch (Exception e) {
            promise.reject("LICENSE_STATUS_ERROR", e.getMessage(), e);
        }
    }

    private WritableMap buildLicenseStatusMap(android.content.Context context) {
        LicenseResult res = LicenseManager.getInstance(context).getResult();
        WritableMap map = Arguments.createMap();
        map.putBoolean("isValid", res.isValid());
        map.putBoolean("valid", res.isValid());
        map.putString("status", res.getStatus().name());
        if (res.getAppId() != null) {
            map.putString("appId", res.getAppId());
        }
        if (res.getCustomer() != null) {
            map.putString("customer", res.getCustomer());
        }
        if (res.getOrder() != null) {
            map.putString("order", res.getOrder());
        }
        map.putString("tier", res.getTier() != null ? res.getTier() : "none");

        WritableArray entitlementsArr = Arguments.createArray();
        if (res.getEntitlements() != null) {
            for (String entitlement : res.getEntitlements()) {
                entitlementsArr.pushString(entitlement);
            }
        } else {
            entitlementsArr.pushString("core");
        }
        map.putArray("entitlements", entitlementsArr);
        map.putDouble("maxBuildStamp", (double) res.getMaxBuildStamp());
        map.putDouble("exp", (double) res.getExp());

        if (res.getErrorMessage() != null) {
            map.putString("errorMessage", res.getErrorMessage());
        }

        return map;
    }

    @ReactMethod
    public void addListener(String eventName) {
        // Keep NativeEventEmitter happy without warning
    }

    @ReactMethod
    public void removeListeners(double count) {
        // Keep NativeEventEmitter happy without warning
    }

    private WritableMap getStateMap() {
        ReactApplicationContext context = getReactApplicationContext();
        TrackerSettings settings = TrackerSettings.getInstance(context);
        Odometer odometer = Odometer.getInstance(context);
        DataStore dataStore = DataStore.getInstance(context);
        PermissionManager pm = PermissionManager.getInstance(context);

        WritableMap state = new WritableNativeMap();
        state.putBoolean("enabled", settings.isEnabled());
        state.putBoolean("isMoving", settings.isMoving());
        state.putDouble("odometer", odometer.getOdometer());
        state.putString("trackingMode", settings.isMoving() ? "LOCATION" : "STATIONARY");
        state.putInt("pendingSyncCount", dataStore.getPendingCount());
        state.putInt("pendingCount", dataStore.getPendingCount());
        state.putInt("authorizationStatus", pm.getAuthorizationStatus(context));
        state.putInt("accuracyAuthorization", pm.getAccuracyAuthorization());
        state.putMap("licenseStatus", buildLicenseStatusMap(context));
        return state;
    }

    private Map<String, String> readableMapToStringMap(@Nullable ReadableMap map) {
        Map<String, String> out = new HashMap<>();
        if (map == null) {
            return out;
        }
        ReadableMapKeySetIterator it = map.keySetIterator();
        while (it.hasNextKey()) {
            String key = it.nextKey();
            switch (map.getType(key)) {
                case String:
                    String val = map.getString(key);
                    if (val != null) {
                        out.put(key, val);
                    }
                    break;
                case Number:
                    double d = map.getDouble(key);
                    out.put(key, (d == Math.rint(d) && !Double.isInfinite(d))
                            ? String.valueOf((long) d)
                            : String.valueOf(d));
                    break;
                case Boolean:
                    out.put(key, String.valueOf(map.getBoolean(key)));
                    break;
                default:
                    break;
            }
        }
        return out;
    }
}
