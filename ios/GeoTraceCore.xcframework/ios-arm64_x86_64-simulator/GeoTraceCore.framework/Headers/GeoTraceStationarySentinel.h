#import <Foundation/Foundation.h>
#import <CoreLocation/CoreLocation.h>

NS_ASSUME_NONNULL_BEGIN

typedef NS_ENUM(NSInteger, GeoTraceSentinelState) {
    GeoTraceSentinelStateMoving,
    GeoTraceSentinelStateSettling,
    GeoTraceSentinelStateStationary
};

@class GeoTraceStationarySentinel;

@protocol GeoTraceStationarySentinelDelegate <NSObject>
@required
- (void)sentinelDidSettleAtLocation:(CLLocation *)anchorLocation radius:(double)radius;
- (void)sentinelDidDetectBreakoutFromLocation:(CLLocation *)anchorLocation;
@end

/**
 * Intelligent resting state-machine and stationary anchor sentinel.
 * Collects fixes during a settling window, computes robust median centroid coordinates
 * and dynamic circular boundaries, and triggers GPS hardware power-down when at rest.
 */
@interface GeoTraceStationarySentinel : NSObject

@property (nonatomic, weak, nullable) id<GeoTraceStationarySentinelDelegate> delegate;
@property (nonatomic, assign, readonly) GeoTraceSentinelState state;
@property (nonatomic, assign) NSTimeInterval settleWindow; // Default: 120.0 seconds
@property (nonatomic, assign) double minimumThreshold;     // Default: 25.0 meters
@property (nonatomic, assign) double accuracyThresholdMultiplier; // Default: 1.5
@property (nonatomic, assign) double accuracyCapMultiplier;       // Default: 2.0
@property (nonatomic, assign) NSInteger movementHits;             // Default: 2 consecutive outside fixes

@property (nonatomic, strong, readonly, nullable) CLLocation *anchorLocation;
@property (nonatomic, assign, readonly) double threshold;
@property (nonatomic, assign, readonly) NSTimeInterval settledAt;

- (instancetype)initWithSettleWindow:(NSTimeInterval)settleWindow;

/**
 * Feeds an incoming filtered location into the sentinel state machine.
 */
- (void)observeLocation:(CLLocation *)location isMoving:(BOOL)isMoving;

/**
 * Invoked when CoreMotion activity changes.
 */
- (void)onMotionChange:(BOOL)isMoving;

/**
 * Manually forces immediate stationary state deployment (e.g. from changePace:NO).
 */
- (void)forceStationaryAtLocation:(CLLocation *)location;

/**
 * Resets the sentinel state machine back to MOVING.
 */
- (void)reset;

@end

NS_ASSUME_NONNULL_END

