#import <Foundation/Foundation.h>
#import <CoreMotion/CoreMotion.h>

NS_ASSUME_NONNULL_BEGIN

@class GeoTraceMotionDetector;

@protocol GeoTraceMotionDetectorDelegate <NSObject>
@optional
- (void)motionDetector:(GeoTraceMotionDetector *)detector
     didUpdateActivity:(NSString *)activityType
            confidence:(NSInteger)confidence
              isMoving:(BOOL)isMoving;
@end

@interface GeoTraceMotionDetector : NSObject

@property (nonatomic, weak, nullable) id<GeoTraceMotionDetectorDelegate> delegate;
@property (nonatomic, readonly) BOOL isMonitoring;
@property (nonatomic, readonly) BOOL isMoving;
@property (nonatomic, readonly, copy) NSString *lastActivityType;
@property (nonatomic, readonly) NSInteger lastConfidence;

+ (instancetype)sharedInstance;
+ (BOOL)isActivityAvailable;

- (void)startMonitoring;
- (void)stopMonitoring;
- (void)updateCurrentSpeed:(double)speed;
- (void)setIsMoving:(BOOL)isMoving;
- (BOOL)isStill;
- (void)requestMotionPermissionWithCompletion:(nullable void (^)(BOOL granted))completion;
- (NSDictionary<NSString *, id> *)currentActivityDictionary;

@end

NS_ASSUME_NONNULL_END

