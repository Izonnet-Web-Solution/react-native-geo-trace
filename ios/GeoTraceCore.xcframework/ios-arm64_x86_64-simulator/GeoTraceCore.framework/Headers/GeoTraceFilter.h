#import <Foundation/Foundation.h>
#import <CoreLocation/CoreLocation.h>
#import "GeoTraceKalmanFilter.h"

NS_ASSUME_NONNULL_BEGIN

typedef NS_ENUM(NSInteger, GeoTraceFilterDecision) {
    GeoTraceFilterDecisionAccepted = 0,
    GeoTraceFilterDecisionAdjusted = 1,
    GeoTraceFilterDecisionRejected = 2
};

@interface GeoTraceFilterResult : NSObject

@property (nonatomic, assign) GeoTraceFilterDecision decision;
@property (nonatomic, copy) NSString *reason;
@property (nonatomic, strong, nullable) CLLocation *smoothedLocation;
@property (nonatomic, assign) double deltaDistance;

+ (instancetype)acceptedWithLocation:(CLLocation *)location delta:(double)delta;
+ (instancetype)adjustedWithLocation:(CLLocation *)location reason:(NSString *)reason delta:(double)delta;
+ (instancetype)rejectedWithReason:(NSString *)reason;

@end

@interface GeoTraceFilter : NSObject

@property (nonatomic, assign) double accuracyThreshold;
@property (nonatomic, assign) double odometerAccuracyThreshold;
@property (nonatomic, assign) double maxImpliedSpeed;
@property (nonatomic, assign) BOOL useKalman;
@property (nonatomic, readonly, nullable) CLLocation *lastAcceptedLocation;

- (instancetype)init;

/**
 * Evaluates an incoming raw CLLocation against accuracy gates, implied velocity caps,
 * and 2D Kalman smoothing.
 *
 * @param location Incoming raw fix from CoreLocation.
 * @param isMoving Current motion state from GeoTraceMotionDetector.
 * @param distanceFilter Configured distance filter threshold.
 * @return Filter evaluation outcome with smoothed coordinates and displacement.
 */
- (GeoTraceFilterResult *)evaluateLocation:(CLLocation *)location
                                  isMoving:(BOOL)isMoving
                            distanceFilter:(double)distanceFilter;

- (void)reset;
- (void)onMotionChange:(BOOL)isMoving;

@end

NS_ASSUME_NONNULL_END
