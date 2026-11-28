#import "CustomPathTrackerModule.h"

#if __has_include(<GeoTraceCore/GeoTraceLocationEngine.h>)
#import <GeoTraceCore/GeoTraceConfig.h>
#import <GeoTraceCore/GeoTraceLicenseManager.h>
#import <GeoTraceCore/GeoTraceLocationEngine.h>
#import <GeoTraceCore/GeoTraceMotionDetector.h>
#import <GeoTraceCore/GeoTraceOdometer.h>
#import <GeoTraceCore/GeoTraceDataStore.h>
#import <GeoTraceCore/GeoTraceHttpSyncEngine.h>
#else
#import "../Core/GeoTraceConfig.h"
#import "../Core/GeoTraceLicenseManager.h"
#import "../Core/GeoTraceLocationEngine.h"
#import "../Core/GeoTraceMotionDetector.h"
#import "../Core/GeoTraceOdometer.h"
#import "../Storage/GeoTraceDataStore.h"
#import "../Sync/GeoTraceHttpSyncEngine.h"
#endif

#import <CoreLocation/CoreLocation.h>
#import <UIKit/UIKit.h>

static CustomPathTrackerModule *sSharedInstance = nil;

@interface CustomPathTrackerModule () {
  BOOL _hasListeners;
  BOOL _enabled;
  BOOL _isMoving;
  NSInteger _lastEmittedMotionState;
  double _odometer;
  NSString *_trackingMode;
  NSInteger _pendingSyncCount;
  GeoTraceConfig *_config;
  GeoTraceLocationEngine *_locationEngine;
  GeoTraceMotionDetector *_motionDetector;
}
@end

@implementation CustomPathTrackerModule

RCT_EXPORT_MODULE(CustomPathTrackerModule);

+ (BOOL)requiresMainQueueSetup {
  return YES;
}

+ (nullable instancetype)sharedInstance {
  return sSharedInstance;
}

- (instancetype)init {
  self = [super init];
  if (self) {
    sSharedInstance = self;
    _hasListeners = NO;
    _enabled = [[NSUserDefaults standardUserDefaults] boolForKey:@"com.geotrace.tracking_active"];
    if (_enabled && ![[GeoTraceLicenseManager sharedInstance] isTrackingAuthorized]) {
      _enabled = NO;
      [[NSUserDefaults standardUserDefaults] setBool:NO forKey:@"com.geotrace.tracking_active"];
    }
    _isMoving = NO;
    _lastEmittedMotionState = -1;
    _odometer = 0.0;
    _trackingMode = @"LOCATION";
    _pendingSyncCount = 0;

    _config = [GeoTraceConfig sharedInstance];
    _locationEngine = [GeoTraceLocationEngine sharedInstance];
    _locationEngine.delegate = self;
    _motionDetector = [GeoTraceMotionDetector sharedInstance];
    // GeoTraceLocationEngine is the primary native delegate of _motionDetector to handle
    // continuous hardware motion breakout directly in pure native background without JS dependency
    [GeoTraceHttpSyncEngine sharedInstance].delegate = self;
    [GeoTraceDataStore sharedInstance].delegate = self;

    // Register for iOS Low Power Mode system notifications
    [[NSNotificationCenter defaultCenter]
        addObserver:self
           selector:@selector(handlePowerStateDidChange:)
               name:NSProcessInfoPowerStateDidChangeNotification
             object:nil];
  }
  return self;
}

- (void)dealloc {
  [[NSNotificationCenter defaultCenter] removeObserver:self];
  if (sSharedInstance == self) {
    sSharedInstance = nil;
  }
}

#pragma mark - RCTEventEmitter Overrides

- (NSArray<NSString *> *)supportedEvents {
  return @[
    @"onLocation", @"location", @"onMotionChange", @"motionchange",
    @"onGeofence", @"geofence", @"onSyncStatus", @"syncstatus",
    @"onPowerSaveChange", @"powersavechange", @"onProviderChange",
    @"providerchange"
  ];
}

- (void)startObserving {
  _hasListeners = YES;
  NSLog(@"[CustomPathTrackerModule] startObserving: JS listeners active.");

    // Eager initial telemetry replay: ONLY if tracking service is actually
    // active!
    if (_enabled) {
      if (_locationEngine.lastLocationData) {
        [self sendLocationEvent:_locationEngine.lastLocationData];
      }
      [self sendMotionChangeEvent:_isMoving
                         location:_locationEngine.lastLocationData];
    }

    NSInteger pending = [[GeoTraceDataStore sharedInstance] getPendingCount];
    [self sendSyncStatusEvent:@{
      @"pending" : @(pending),
      @"synced" : @(0),
      @"success" : @(YES)
    }];
  }

  -(void)stopObserving {
    _hasListeners = NO;
    NSLog(
        @"[CustomPathTrackerModule] stopObserving: All JS listeners removed.");
  }

#pragma mark - Internal Event Dispatchers

  -(void)sendLocationEvent : (NSDictionary *)locationData {
    if (!_hasListeners) {
      return;
    }
    if (![NSThread isMainThread]) {
      dispatch_async(dispatch_get_main_queue(), ^{
        [self sendLocationEvent:locationData];
      });
      return;
    }
    [self sendEventWithName:@"onLocation" body:locationData];
    [self sendEventWithName:@"location" body:locationData];
  }

  -(void)sendMotionChangeEvent : (BOOL)isMoving location
      : (nullable NSDictionary *)locationData {
    if (!_hasListeners) {
      return;
    }
    if (![NSThread isMainThread]) {
      dispatch_async(dispatch_get_main_queue(), ^{
        [self sendMotionChangeEvent:isMoving location:locationData];
      });
      return;
    }

    @synchronized(self) {
      if (_lastEmittedMotionState != -1 &&
          _lastEmittedMotionState == (isMoving ? 1 : 0)) {
        return; // Deduplication latch: do not fire duplicate pace transitions!
      }
      _lastEmittedMotionState = (isMoving ? 1 : 0);
      _isMoving = isMoving;
    }

    NSMutableDictionary *body =
        [NSMutableDictionary dictionaryWithObject:@(isMoving)
                                           forKey:@"isMoving"];
    if (locationData) {
      body[@"location"] = locationData;
    }
    [self sendEventWithName:@"onMotionChange" body:body];
    [self sendEventWithName:@"motionchange" body:body];
  }

  -(void)sendGeofenceEvent : (NSDictionary *)geofenceData {
    if (!_hasListeners) {
      return;
    }
    if (![NSThread isMainThread]) {
      dispatch_async(dispatch_get_main_queue(), ^{
        [self sendGeofenceEvent:geofenceData];
      });
      return;
    }
    [self sendEventWithName:@"onGeofence" body:geofenceData];
    [self sendEventWithName:@"geofence" body:geofenceData];
  }

  -(void)sendSyncStatusEvent : (NSDictionary *)syncData {
    if (!_hasListeners) {
      return;
    }
    if (![NSThread isMainThread]) {
      dispatch_async(dispatch_get_main_queue(), ^{
        [self sendSyncStatusEvent:syncData];
      });
      return;
    }
    [self sendEventWithName:@"onSyncStatus" body:syncData];
    [self sendEventWithName:@"syncstatus" body:syncData];
  }

  -(void)sendPowerSaveChangeEvent : (BOOL)isPowerSave {
    if (!_hasListeners) {
      return;
    }
    if (![NSThread isMainThread]) {
      dispatch_async(dispatch_get_main_queue(), ^{
        [self sendPowerSaveChangeEvent:isPowerSave];
      });
      return;
    }
    NSDictionary *body = @{@"isPowerSaveMode" : @(isPowerSave)};
    [self sendEventWithName:@"onPowerSaveChange" body:body];
    [self sendEventWithName:@"powersavechange" body:body];
  }

  -(void)sendProviderChangeEvent : (NSDictionary *)providerData {
    if (!_hasListeners) {
      return;
    }
    if (![NSThread isMainThread]) {
      dispatch_async(dispatch_get_main_queue(), ^{
        [self sendProviderChangeEvent:providerData];
      });
      return;
    }
    [self sendEventWithName:@"onProviderChange" body:providerData];
    [self sendEventWithName:@"providerchange" body:providerData];
  }

  -(void)handlePowerStateDidChange : (NSNotification *)notification {
    BOOL isLowPower = [NSProcessInfo processInfo].isLowPowerModeEnabled;
    [self sendPowerSaveChangeEvent:isLowPower];
  }

#pragma mark - Helper State Mappers

  -(NSDictionary *)getStateMap {
    _odometer = _locationEngine.odometer;
    _isMoving = _locationEngine.isMoving;
    _pendingSyncCount = [[GeoTraceDataStore sharedInstance] getPendingCount];
    NSString *currentMode = _trackingMode ?: @"LOCATION";
    if (_locationEngine.sentinel.state == GeoTraceSentinelStateStationary) {
      currentMode = @"STATIONARY";
    }

    NSMutableDictionary *state = [NSMutableDictionary dictionaryWithDictionary:@{
      @"enabled" : @(_enabled),
      @"isMoving" : @(_isMoving),
      @"odometer" : @(_odometer),
      @"trackingMode" : currentMode,
      @"pendingSyncCount" : @(_pendingSyncCount),
      @"pendingCount" : @(_pendingSyncCount)
    }];
    state[@"licenseStatus"] = [[GeoTraceLicenseManager sharedInstance] getLicenseStatusDictionary];
    return [state copy];
  }

#pragma mark - Exported Native Methods (Matching TypeScript Contract)

  RCT_EXPORT_METHOD(ready : (NSDictionary *)config resolver : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      if (config[@"license"] && [config[@"license"] isKindOfClass:[NSString class]]) {
        [[GeoTraceLicenseManager sharedInstance] initializeWithLicense:(NSString *)config[@"license"]];
      } else {
        [[GeoTraceLicenseManager sharedInstance] showEvaluationBannerIfNeeded];
      }
      [_config updateWithDictionary:config];
      if (_config.debug) {
        NSLog(@"[CustomPathTrackerModule] ready() invoked with config: %@",
              config);
      }
      _locationEngine.config = _config;

      // Defense check & auto-resume: if tracking was active
      if (_enabled) {
        if (![[GeoTraceLicenseManager sharedInstance] isTrackingAuthorized]) {
          _enabled = NO;
          _isMoving = NO;
          [[NSUserDefaults standardUserDefaults] setBool:NO forKey:@"com.geotrace.tracking_active"];
          [_locationEngine stopUpdatingLocation];
          [_motionDetector stopMonitoring];
        } else {
          [_locationEngine startUpdatingLocation];
          if (_config.disableMotionActivityUpdates) {
            [_motionDetector setIsMoving:NO];
            [_motionDetector stopMonitoring];
          } else {
            [_motionDetector setIsMoving:YES];
            [_motionDetector startMonitoring];
          }
        }
      }

      // Trigger auto-sync if pending offline records meet threshold
      NSInteger pending = [[GeoTraceDataStore sharedInstance] getPendingCount];
      if (_config.autoSync && _config.url && _config.url.length > 0 &&
          pending >= _config.autoSyncThreshold) {
        [[GeoTraceHttpSyncEngine sharedInstance] syncWithCompletion:nil];
      }

      resolve([self getStateMap]);
    } @catch (NSException *e) {
      reject(@"READY_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(setConfig : (NSDictionary *)config resolver : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      if (config[@"license"] && [config[@"license"] isKindOfClass:[NSString class]]) {
        [[GeoTraceLicenseManager sharedInstance] initializeWithLicense:(NSString *)config[@"license"]];
      } else {
        [[GeoTraceLicenseManager sharedInstance] showEvaluationBannerIfNeeded];
      }
      [_config updateWithDictionary:config];
      if (_config.debug) {
        NSLog(@"[CustomPathTrackerModule] setConfig() invoked with config: %@",
              config);
      }
      _locationEngine.config = _config;

      // Defense check & auto-resume: if tracking was active
      if (_enabled) {
        if (![[GeoTraceLicenseManager sharedInstance] isTrackingAuthorized]) {
          _enabled = NO;
          _isMoving = NO;
          [[NSUserDefaults standardUserDefaults] setBool:NO forKey:@"com.geotrace.tracking_active"];
          [_locationEngine stopUpdatingLocation];
          [_motionDetector stopMonitoring];
        } else {
          [_locationEngine startUpdatingLocation];
          if (_config.disableMotionActivityUpdates) {
            [_motionDetector setIsMoving:NO];
            [_motionDetector stopMonitoring];
          } else {
            [_motionDetector setIsMoving:YES];
            [_motionDetector startMonitoring];
          }
        }
      }

      // Check auto-sync trigger on configuration change
      NSInteger pending = [[GeoTraceDataStore sharedInstance] getPendingCount];
      if (_config.autoSync && _config.url && _config.url.length > 0 &&
          pending >= _config.autoSyncThreshold) {
        [[GeoTraceHttpSyncEngine sharedInstance] syncWithCompletion:nil];
      }

      resolve([self getStateMap]);
    } @catch (NSException *e) {
      reject(@"SET_CONFIG_ERROR", e.reason, nil);
    }
  }

  - (BOOL)rejectIfUnauthorized:(RCTPromiseRejectBlock)reject {
    if (![[GeoTraceLicenseManager sharedInstance] isTrackingAuthorized]) {
      GeoTraceLicenseResult *licenseRes = [GeoTraceLicenseManager sharedInstance].currentResult;
      NSString *errMsg = licenseRes.errorMessage ?: @"License validation failed: Active commercial license required for production tracking";
      reject(@"LICENSE_VALIDATION_FAILURE", errMsg, nil);
      return YES;
    }
    return NO;
  }

  RCT_EXPORT_METHOD(start : (RCTPromiseResolveBlock)resolve rejecter : (
      RCTPromiseRejectBlock)reject) {
    @try {
      NSLog(@"[CustomPathTrackerModule] start() invoked");
      if ([self rejectIfUnauthorized:reject]) {
        return;
      }
      if (![CLLocationManager locationServicesEnabled]) {
        [_locationEngine presentLocationServicesAlert:NO];
        reject(@"LOCATION_SERVICES_DISABLED",
               @"Location services are disabled on this device. Please enable "
               @"Location Services in Settings.",
               nil);
        return;
      }
      _enabled = YES;
      [[NSUserDefaults standardUserDefaults] setBool:YES forKey:@"com.geotrace.tracking_active"];
      [[NSUserDefaults standardUserDefaults] synchronize];
      _isMoving = YES;
      _lastEmittedMotionState = -1;
      [_locationEngine startUpdatingLocation];
      if (_config.disableMotionActivityUpdates) {
        [_motionDetector setIsMoving:NO];
        [_motionDetector stopMonitoring];
      } else {
        [_motionDetector setIsMoving:YES];
        [_motionDetector startMonitoring];
      }
      resolve([self getStateMap]);
    } @catch (NSException *e) {
      reject(@"START_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(stop : (RCTPromiseResolveBlock)resolve rejecter : (
      RCTPromiseRejectBlock)reject) {
    @try {
      NSLog(@"[CustomPathTrackerModule] stop() invoked");
      _enabled = NO;
      [[NSUserDefaults standardUserDefaults] setBool:NO forKey:@"com.geotrace.tracking_active"];
      [[NSUserDefaults standardUserDefaults] synchronize];
      _isMoving = NO;
      _lastEmittedMotionState = -1;
      [_locationEngine stopUpdatingLocation];
      [_motionDetector setIsMoving:NO];
      [_motionDetector stopMonitoring];
      resolve([self getStateMap]);
    } @catch (NSException *e) {
      reject(@"STOP_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(changePace : (BOOL)isMoving resolver : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      NSLog(@"[CustomPathTrackerModule] changePace(%d) invoked", isMoving);
      if ([self rejectIfUnauthorized:reject]) {
        return;
      }
      _isMoving = isMoving;
      [_motionDetector setIsMoving:isMoving];
      [_locationEngine changePace:isMoving];
      resolve([self getStateMap]);
    } @catch (NSException *e) {
      reject(@"CHANGE_PACE_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(getState : (RCTPromiseResolveBlock)resolve rejecter : (
      RCTPromiseRejectBlock)reject) {
    @try {
      resolve([self getStateMap]);
    } @catch (NSException *e) {
      reject(@"GET_STATE_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(getLicenseStatus : (RCTPromiseResolveBlock)resolve rejecter : (
      RCTPromiseRejectBlock)reject) {
    @try {
      resolve([[GeoTraceLicenseManager sharedInstance] getLicenseStatusDictionary]);
    } @catch (NSException *e) {
      reject(@"LICENSE_STATUS_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(getCurrentPosition : (NSDictionary *)options resolver : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      if ([self rejectIfUnauthorized:reject]) {
        return;
      }
      NSDictionary *opts = ([options isKindOfClass:[NSDictionary class]]) ? options : @{};
      [_locationEngine
          requestSingleLocationWithOptions:opts
                                completion:^(
                                    NSDictionary *_Nullable locationData, NSError *_Nullable error) {
                                  if (error) {
                                    reject(@"GET_POSITION_ERROR", error.localizedDescription, error);
                                  } else if (locationData) {
                                    resolve(locationData);
                                  } else {
                                    reject(@"GET_POSITION_ERROR", @"Unable to retrieve GPS fix", nil);
                                  }
                                }];
    } @catch (NSException *e) {
      reject(@"GET_POSITION_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(getOdometer : (RCTPromiseResolveBlock)resolve rejecter : (
      RCTPromiseRejectBlock)reject) {
    @try {
      _odometer = _locationEngine.odometer;
      resolve(@(_odometer));
    } @catch (NSException *e) {
      reject(@"GET_ODOMETER_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(setOdometer : (double)value resolver : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      _odometer = value;
      _locationEngine.odometer = value;
      resolve(@(value));
    } @catch (NSException *e) {
      reject(@"SET_ODOMETER_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(resetOdometer : (RCTPromiseResolveBlock)resolve rejecter : (
      RCTPromiseRejectBlock)reject) {
    @try {
      _odometer = 0.0;
      _locationEngine.odometer = 0.0;
      resolve(@(0.0));
    } @catch (NSException *e) {
      reject(@"RESET_ODOMETER_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(sync : (RCTPromiseResolveBlock)resolve rejecter : (
      RCTPromiseRejectBlock)reject) {
    @try {
      if ([self rejectIfUnauthorized:reject]) {
        return;
      }
      [[GeoTraceHttpSyncEngine sharedInstance]
          syncWithCompletion:^(BOOL success, NSInteger uploadedCount,
                               NSInteger remainingCount,
                               NSError *_Nullable error) {
            if (error && uploadedCount == 0) {
              reject(@"SYNC_ERROR", error.localizedDescription, error);
            } else {
              self->_pendingSyncCount = remainingCount;
              resolve(@{
                @"success" : @(success),
                @"uploadedCount" : @(uploadedCount),
                @"remainingCount" : @(remainingCount)
              });
            }
          }];
    } @catch (NSException *e) {
      reject(@"SYNC_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(getPendingCount : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      NSInteger pending = [[GeoTraceDataStore sharedInstance] getPendingCount];
      _pendingSyncCount = pending;
      resolve(@(pending));
    } @catch (NSException *e) {
      reject(@"GET_COUNT_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(getCount : (RCTPromiseResolveBlock)resolve rejecter : (
      RCTPromiseRejectBlock)reject) {
    @try {
      NSInteger total = [[GeoTraceDataStore sharedInstance] getTotalCount];
      resolve(@(total));
    } @catch (NSException *e) {
      reject(@"GET_COUNT_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(getLocations : (NSDictionary *)query resolver : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      NSArray *locations =
          [[GeoTraceDataStore sharedInstance] getLocationsWithQuery:query];
      resolve(locations ?: @[]);
    } @catch (NSException *e) {
      reject(@"GET_LOCATIONS_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(destroyLocations : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      BOOL success = [[GeoTraceDataStore sharedInstance] clear];
      _pendingSyncCount = 0;
      resolve(@(success));
    } @catch (NSException *e) {
      reject(@"DESTROY_LOCATIONS_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(destroyLocation : (NSString *)uuid resolver : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      BOOL success =
          [[GeoTraceDataStore sharedInstance] destroyLocationWithUuid:uuid];
      _pendingSyncCount = [[GeoTraceDataStore sharedInstance] getPendingCount];
      resolve(@(success));
    } @catch (NSException *e) {
      reject(@"DESTROY_LOCATION_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(addGeofence : (NSDictionary *)geofence resolver : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      if ([self rejectIfUnauthorized:reject]) {
        return;
      }
      NSError *error = nil;
      BOOL success = [_locationEngine addGeofence:geofence error:&error];
      if (success) {
        resolve(@(YES));
      } else {
        reject(@"ADD_GEOFENCE_ERROR",
               error.localizedDescription ?: @"Failed to add geofence", error);
      }
    } @catch (NSException *e) {
      reject(@"ADD_GEOFENCE_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(removeGeofence : (NSString *)identifier resolver : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      NSError *error = nil;
      BOOL success = [_locationEngine removeGeofence:identifier error:&error];
      if (success) {
        resolve(@(YES));
      } else {
        reject(@"REMOVE_GEOFENCE_ERROR",
               error.localizedDescription ?: @"Failed to remove geofence",
               error);
      }
    } @catch (NSException *e) {
      reject(@"REMOVE_GEOFENCE_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(removeGeofences : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      [_locationEngine removeGeofences];
      resolve(@(YES));
    } @catch (NSException *e) {
      reject(@"REMOVE_GEOFENCES_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(getGeofences : (RCTPromiseResolveBlock)resolve rejecter : (
      RCTPromiseRejectBlock)reject) {
    @try {
      NSArray *geofences = [_locationEngine getGeofences];
      resolve(geofences ?: @[]);
    } @catch (NSException *e) {
      reject(@"GET_GEOFENCES_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(isIgnoringBatteryOptimizations : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    // iOS does not have Android-style OEM battery optimization whitelists;
    // always returns true
    resolve(@(YES));
  }

  RCT_EXPORT_METHOD(isPowerSaveMode : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      BOOL isLowPower = [NSProcessInfo processInfo].isLowPowerModeEnabled;
      resolve(@(isLowPower));
    } @catch (NSException *e) {
      reject(@"POWER_SAVE_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(getDeviceInfo : (RCTPromiseResolveBlock)resolve rejecter : (
      RCTPromiseRejectBlock)reject) {
    @try {
      NSDictionary *info = @{
        @"manufacturer" : @"Apple",
        @"model" : [[UIDevice currentDevice] model],
        @"version" : [[UIDevice currentDevice] systemVersion],
        @"platform" : @"ios",
        @"framework" : @"react-native"
      };
      resolve(info);
    } @catch (NSException *e) {
      reject(@"DEVICE_INFO_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(getProviderState : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      resolve([_locationEngine getProviderState]);
    } @catch (NSException *e) {
      reject(@"GET_PROVIDER_STATE_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(requestLocationSettings : (
      RCTPromiseResolveBlock)resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      BOOL enabled = [CLLocationManager locationServicesEnabled];
      if (!enabled) {
        [_locationEngine presentLocationServicesAlert:YES];
      }
      resolve(@(enabled));
    } @catch (NSException *e) {
      reject(@"LOCATION_SETTINGS_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(requestPermission : (
      NSString *_Nullable)permission resolver : (RCTPromiseResolveBlock)
                        resolve rejecter : (RCTPromiseRejectBlock)reject) {
    @try {
      if (permission &&
          [permission.lowercaseString isEqualToString:@"motion"]) {
        [[GeoTraceMotionDetector sharedInstance]
            requestMotionPermissionWithCompletion:^(BOOL granted) {
              if (granted) {
                resolve(@(1));
              } else {
                reject(@"1", @"Motion authorization not granted", nil);
              }
            }];
        return;
      }

      [_locationEngine requestAuthorizationWithCompletion:^(
                           CLAuthorizationStatus status) {
        if (status == kCLAuthorizationStatusAuthorizedAlways ||
            status == kCLAuthorizationStatusAuthorizedWhenInUse) {
          // If requesting all permissions (permission == nil), also ensure
          // Motion is prompted
          if (!permission && [GeoTraceMotionDetector isActivityAvailable]) {
            [[GeoTraceMotionDetector sharedInstance]
                requestMotionPermissionWithCompletion:nil];
          }
          resolve(@((NSInteger)status));
        } else {
          // Reject with the bare status code
          reject(
              [NSString stringWithFormat:@"%ld", (long)status],
              [NSString stringWithFormat:
                            @"Location authorization not granted (status: %ld)",
                            (long)status],
              nil);
        }
      }];
    } @catch (NSException *e) {
      reject(@"REQUEST_PERMISSION_ERROR", e.reason, nil);
    }
  }

  RCT_EXPORT_METHOD(requestTemporaryFullAccuracy : (
      NSString *)purposeKey resolver : (RCTPromiseResolveBlock)
                        resolve rejecter : (RCTPromiseRejectBlock)reject) {
    if (@available(iOS 14.0, *)) {
      NSString *purpose = (purposeKey && purposeKey.length > 0)
                              ? purposeKey
                              : @"GeoTraceTracking";
      [_locationEngine.locationManager
          requestTemporaryFullAccuracyAuthorizationWithPurposeKey:purpose
                                                       completion:^(
                                                           NSError
                                                               *_Nullable error) {
                                                         if (error) {
                                                           reject(
                                                               @"FULL_ACCURACY_"
                                                               @"ERROR",
                                                               error
                                                                   .localizedDescription,
                                                               error);
                                                         } else {
                                                           CLAccuracyAuthorization acc =
                                                               _locationEngine
                                                                   .locationManager
                                                                   .accuracyAuthorization;
                                                           resolve(@(
                                                               acc == CLAccuracyAuthorizationFullAccuracy
                                                                   ? 0
                                                                   : 1));
                                                         }
                                                       }];
    } else {
      resolve(@(0));
    }
  }

  RCT_EXPORT_METHOD(addListener : (NSString *)eventName) {
    [super addListener:eventName];
    _hasListeners = YES;
  }

  RCT_EXPORT_METHOD(removeListeners : (double)count) {
    [super removeListeners:count];
  }

#pragma mark - GeoTraceLocationEngineDelegate

  -(void)locationEngine : (GeoTraceLocationEngine *)engine didUpdateLocation
      : (NSDictionary *)locationData {
    if (!_enabled) {
      return;
    }
    _odometer = engine.odometer;
    _isMoving = engine.isMoving;
    [self sendLocationEvent:locationData];
  }

  -(void)locationEngine : (GeoTraceLocationEngine *)engine didChangeMotionState
      : (BOOL)isMoving location : (nullable NSDictionary *)location {
    if (!_enabled) {
      return;
    }
    _isMoving = isMoving;
    [_motionDetector setIsMoving:isMoving];
    [self sendMotionChangeEvent:isMoving location:location];
  }

  -(void)locationEngine : (GeoTraceLocationEngine *)engine didTransitionGeofence
      : (NSDictionary *)geofenceEvent {
    if (!_enabled) {
      return;
    }
    [self sendGeofenceEvent:geofenceEvent];
  }

  -(void)locationEngine
      : (GeoTraceLocationEngine *)engine didChangeProviderState
      : (NSDictionary *)providerState {
    [self sendProviderChangeEvent:providerState];
  }

  -(void)locationEngine : (GeoTraceLocationEngine *)engine didFailWithError
      : (NSError *)error {
    NSLog(@"[CustomPathTrackerModule] locationEngine failed: %@",
          error.localizedDescription);
  }

#pragma mark - GeoTraceMotionDetectorDelegate

  -(void)motionDetector : (GeoTraceMotionDetector *)detector didUpdateActivity
      : (NSString *)activityType confidence : (NSInteger)confidence isMoving
      : (BOOL)isMoving {
    if (!_enabled) {
      return;
    }
    if (isMoving) {
      // Only resume motion if device was officially stationary and sustained
      // confidence is high
      if (!_isMoving && confidence >= 70 &&
          ![activityType isEqualToString:@"unknown"]) {
        _isMoving = YES;
        [_locationEngine changePace:YES];
      }
    } else {
      // If motion activity indicates stationary, begin stop timeout countdown
      // instead of immediate hard freeze
      [_locationEngine beginStopDetection];
    }
    // DO NOT call sendMotionChangeEvent here! Motion detector updates represent
    // raw sensor activities, whereas motionchange (PACE) is strictly emitted
    // when locationEngine confirms an actual pace transition.
  }

#pragma mark - GeoTraceHttpSyncEngineDelegate

  -(void)httpSyncEngine : (GeoTraceHttpSyncEngine *)engine didUpdateStatus
      : (NSDictionary *)syncStatus {
    if (syncStatus[@"pending"]) {
      _pendingSyncCount = [syncStatus[@"pending"] integerValue];
    }
    [self sendSyncStatusEvent:syncStatus];
  }

#pragma mark - GeoTraceDataStoreDelegate

  -(void)dataStore : (GeoTraceDataStore *)dataStore didPersistRecord
      : (GeoTraceLocationRecord *)record totalPending
      : (NSInteger)totalPending {
    _pendingSyncCount = totalPending;
    [self sendSyncStatusEvent:@{
      @"pending" : @(totalPending),
      @"synced" : @(0),
      @"success" : @(YES)
    }];
  }

  @end
