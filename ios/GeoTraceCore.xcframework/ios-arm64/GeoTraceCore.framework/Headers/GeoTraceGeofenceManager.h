#import <Foundation/Foundation.h>
#import <CoreLocation/CoreLocation.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * Single circular geofence entity registered with the system.
 */
@interface GeoTraceGeofence : NSObject

@property (nonatomic, copy) NSString *identifier;
@property (nonatomic, assign) double latitude;
@property (nonatomic, assign) double longitude;
@property (nonatomic, assign) double radius;
@property (nonatomic, assign) BOOL notifyOnEntry;
@property (nonatomic, assign) BOOL notifyOnExit;
@property (nonatomic, assign) BOOL notifyOnDwell;
@property (nonatomic, assign) NSTimeInterval loiteringDelay; // in seconds
@property (nonatomic, copy, nullable) NSDictionary *extras;

- (instancetype)initWithDictionary:(NSDictionary *)dict;
- (NSDictionary *)toDictionary;
- (CLCircularRegion *)clRegion;

@end

@class GeoTraceGeofenceManager;

@protocol GeoTraceGeofenceManagerDelegate <NSObject>
@required
- (void)geofenceManager:(GeoTraceGeofenceManager *)mgr
          didTransition:(GeoTraceGeofence *)geofence
                 action:(NSString *)action
               location:(nullable CLLocation *)location;
@end

/**
 * Enterprise Geofence Manager handling circular geofence monitoring,
 * Apple 20-region quota optimization via proximity sorting, and dwell loitering timers.
 */
@interface GeoTraceGeofenceManager : NSObject

@property (nonatomic, weak, nullable) id<GeoTraceGeofenceManagerDelegate> delegate;

+ (instancetype)sharedInstance;

- (BOOL)addGeofence:(NSDictionary *)config error:(NSError * _Nullable * _Nullable)error;
- (BOOL)removeGeofence:(NSString *)identifier error:(NSError * _Nullable * _Nullable)error;
- (BOOL)removeGeofence:(NSString *)identifier locationManager:(nullable CLLocationManager *)locationManager error:(NSError * _Nullable * _Nullable)error;
- (void)removeGeofencesWithLocationManager:(nullable CLLocationManager *)locationManager;
- (NSArray<NSDictionary *> *)getGeofences;
- (nullable GeoTraceGeofence *)geofenceForIdentifier:(NSString *)identifier;

/**
 * Evaluates proximity of all registered geofences relative to current device location
 * and ensures the 19 nearest geofences are actively armed in CoreLocation (respecting Apple's 20-region cap).
 */
- (void)evaluateProximityToLocation:(CLLocation *)location locationManager:(CLLocationManager *)manager;

- (void)handleRegionEnter:(CLRegion *)region location:(nullable CLLocation *)location;
- (void)handleRegionExit:(CLRegion *)region location:(nullable CLLocation *)location;

@end

NS_ASSUME_NONNULL_END

