#import <Foundation/Foundation.h>
#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

#if __has_include(<GeoTraceCore/GeoTraceLocationEngine.h>)
#import <GeoTraceCore/GeoTraceLocationEngine.h>
#import <GeoTraceCore/GeoTraceMotionDetector.h>
#import <GeoTraceCore/GeoTraceHttpSyncEngine.h>
#import <GeoTraceCore/GeoTraceDataStore.h>
#else
#import "../Core/GeoTraceLocationEngine.h"
#import "../Core/GeoTraceMotionDetector.h"
#import "../Sync/GeoTraceHttpSyncEngine.h"
#import "../Storage/GeoTraceDataStore.h"
#endif

NS_ASSUME_NONNULL_BEGIN

@interface CustomPathTrackerModule : RCTEventEmitter <RCTBridgeModule, GeoTraceLocationEngineDelegate, GeoTraceMotionDetectorDelegate, GeoTraceHttpSyncEngineDelegate, GeoTraceDataStoreDelegate>

/**
 * Global singleton accessor used by native tracking engines to post events to JS.
 */
+ (nullable instancetype)sharedInstance;

/**
 * Event dispatch helpers for internal iOS subsystems.
 */
- (void)sendLocationEvent:(NSDictionary *)locationData;
- (void)sendMotionChangeEvent:(BOOL)isMoving location:(nullable NSDictionary *)locationData;
- (void)sendGeofenceEvent:(NSDictionary *)geofenceData;
- (void)sendSyncStatusEvent:(NSDictionary *)syncData;
- (void)sendPowerSaveChangeEvent:(BOOL)isPowerSave;
- (void)sendProviderChangeEvent:(NSDictionary *)providerData;

@end

NS_ASSUME_NONNULL_END

