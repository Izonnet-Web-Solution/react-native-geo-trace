#import <Foundation/Foundation.h>
#import <CoreLocation/CoreLocation.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * Thread-safe odometer engine maintaining cumulative travel distance and accumulated
 * GPS measurement error uncertainty.
 * Includes Hold-Anchor anti-drift filtering at rest and atomic disk persistence across app restarts.
 */
@interface GeoTraceOdometer : NSObject

@property (nonatomic, readonly) double odometer;
@property (nonatomic, readonly) double odometerError;
@property (nonatomic, readonly, nullable) CLLocation *lastLocation;
@property (nonatomic, assign) double anchorRadius; // Default 15.0 meters
@property (nonatomic, assign) BOOL useKalmanFilter; // Default YES

+ (instancetype)sharedInstance;

- (void)ensureLoaded;
- (void)setOdometer:(double)meters;
- (void)reset;
- (void)resetOdometerState;
- (void)onMotionChange:(BOOL)isMoving;

/**
 * Evaluates candidate displacement against hold-anchor radius, sub-walking noise,
 * kinematic velocity caps, and 1D Kalman smoothing in meters.
 *
 * @param delta Candidate displacement in meters from filter.
 * @param location Current location fix.
 * @param isMoving Current motion state from detector.
 * @return Accepted distance increment added to odometer (0.0 if resting or within hold anchor).
 */
- (double)evaluateDisplacement:(double)delta fromLocation:(CLLocation *)location isMoving:(BOOL)isMoving;

@end

NS_ASSUME_NONNULL_END

