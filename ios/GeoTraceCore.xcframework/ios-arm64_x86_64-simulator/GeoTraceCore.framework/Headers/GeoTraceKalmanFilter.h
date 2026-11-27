#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * 1D Recursive Discrete Kalman Filter with Dynamic Variance Scaling.
 * Dynamically tunes Process Variance (Q) and Measurement Variance (R) based on
 * ground velocity and GPS horizontal accuracy uncertainty.
 */
@interface GeoTraceKalmanFilter : NSObject

@property (nonatomic, readonly) double estimate;
@property (nonatomic, readonly) double covariance;
@property (nonatomic, readonly) double processVariance;
@property (nonatomic, readonly) double measurementVariance;
@property (nonatomic, readonly) BOOL isCold;
@property (nonatomic, assign) BOOL debug;

- (instancetype)init;
- (instancetype)initWithInitialEstimate:(double)estimate;

/**
 * Dynamically adjusts Process Variance (Q) and Measurement Variance (R)
 * based on vehicle/pedestrian dynamics.
 *
 * @param speed Ground velocity in meters per second (m/s).
 * @param accuracy GPS circular error horizontal accuracy in meters.
 * @param distanceFilter Configured distance filter threshold in meters.
 */
- (void)configureForSpeed:(double)speed accuracy:(double)accuracy distanceFilter:(double)distanceFilter;

/**
 * Executes a single discrete Kalman predict-update cycle.
 *
 * @param measurement Observed scalar value (coordinate or displacement).
 * @param accuracy GPS horizontal accuracy in meters.
 * @return Filtered, variance-reduced state estimate.
 */
- (double)process:(double)measurement accuracy:(double)accuracy;

/**
 * Resets filter state to a known baseline value.
 */
- (void)resetWithValue:(double)value;

@end

NS_ASSUME_NONNULL_END

