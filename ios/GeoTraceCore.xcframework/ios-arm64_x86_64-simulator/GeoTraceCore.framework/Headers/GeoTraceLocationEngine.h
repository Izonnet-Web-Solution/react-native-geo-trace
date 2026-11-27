#import <Foundation/Foundation.h>
#import <CoreLocation/CoreLocation.h>
#import "GeoTraceConfig.h"
#import "GeoTraceFilter.h"
#import "GeoTraceOdometer.h"
#import "GeoTraceStationarySentinel.h"
#import "GeoTraceGeofenceManager.h"
#import "GeoTraceMotionDetector.h"

NS_ASSUME_NONNULL_BEGIN

@class GeoTraceLocationEngine;

@protocol GeoTraceLocationEngineDelegate <NSObject>
@optional
- (void)locationEngine:(GeoTraceLocationEngine *)engine didUpdateLocation:(NSDictionary *)locationData;
- (void)locationEngine:(GeoTraceLocationEngine *)engine didChangeMotionState:(BOOL)isMoving location:(nullable NSDictionary *)location;
- (void)locationEngine:(GeoTraceLocationEngine *)engine didTransitionGeofence:(NSDictionary *)geofenceEvent;
- (void)locationEngine:(GeoTraceLocationEngine *)engine didChangeProviderState:(NSDictionary *)providerState;
- (void)locationEngine:(GeoTraceLocationEngine *)engine didFailWithError:(NSError *)error;
@end

@interface GeoTraceLocationEngine : NSObject <CLLocationManagerDelegate, GeoTraceStationarySentinelDelegate, GeoTraceGeofenceManagerDelegate, GeoTraceMotionDetectorDelegate>

@property (nonatomic, weak, nullable) id<GeoTraceLocationEngineDelegate> delegate;
@property (nonatomic, strong) GeoTraceConfig *config;
@property (nonatomic, strong, readonly) CLLocationManager *locationManager;
@property (nonatomic, strong, readonly) GeoTraceFilter *filter;
@property (nonatomic, strong, readonly) GeoTraceOdometer *odometerEngine;
@property (nonatomic, strong, readonly) GeoTraceStationarySentinel *sentinel;
@property (nonatomic, strong, readonly) GeoTraceGeofenceManager *geofenceManager;
@property (nonatomic, strong, readonly) GeoTraceMotionDetector *motionDetector;
@property (nonatomic, readonly) BOOL isUpdatingLocation;
@property (nonatomic, readonly, nullable) CLLocation *lastLocation;
@property (nonatomic, readonly, nullable) NSDictionary *lastLocationData;
@property (nonatomic, assign) double odometer;
@property (nonatomic, assign) BOOL isMoving;

+ (instancetype)sharedInstance;

- (void)startUpdatingLocation;
- (void)stopUpdatingLocation;
- (void)changePace:(BOOL)isMoving;
- (void)beginStopDetection;
- (void)resetStopTimeoutTimer;
- (double)currentDistanceFilter;

- (void)requestAuthorization;
- (void)requestAuthorizationWithCompletion:(nullable void (^)(CLAuthorizationStatus status))completion;
- (void)presentLocationServicesAlert:(BOOL)force;
- (NSDictionary *)getProviderState;

- (void)requestSingleLocationWithOptions:(nullable NSDictionary *)options completion:(void (^)(NSDictionary * _Nullable locationData, NSError * _Nullable error))completion;
- (void)requestSingleLocationWithCompletion:(void (^)(NSDictionary * _Nullable locationData, NSError * _Nullable error))completion;
- (NSDictionary *)formatLocation:(CLLocation *)location;

// Geofence Management
- (BOOL)addGeofence:(NSDictionary *)geofence error:(NSError * _Nullable * _Nullable)error;
- (BOOL)removeGeofence:(NSString *)identifier error:(NSError * _Nullable * _Nullable)error;
- (void)removeGeofences;
- (NSArray<NSDictionary *> *)getGeofences;

@end

NS_ASSUME_NONNULL_END
