#import <Foundation/Foundation.h>
#import <CoreLocation/CoreLocation.h>

NS_ASSUME_NONNULL_BEGIN

@interface GeoTraceConfig : NSObject

@property (nonatomic, assign) double distanceFilter;
@property (nonatomic, copy) NSString *desiredAccuracy;
@property (nonatomic, assign) double stationaryRadius;
@property (nonatomic, assign) NSInteger stopTimeout;
@property (nonatomic, assign) BOOL disableElasticity;
@property (nonatomic, assign) double elasticityMultiplier;
@property (nonatomic, assign) BOOL stopOnTerminate;
@property (nonatomic, assign) BOOL startOnBoot;
@property (nonatomic, assign) BOOL preventSuspend;
@property (nonatomic, assign) BOOL disableLocationAuthorizationAlert;
@property (nonatomic, assign) BOOL showsBackgroundLocationIndicator;
@property (nonatomic, copy) NSString *locationAuthorizationRequest;
@property (nonatomic, assign) BOOL disableMotionActivityUpdates;
@property (nonatomic, assign) BOOL debug;
@property (nonatomic, assign) NSTimeInterval heartbeatInterval;

@property (nonatomic, assign) BOOL autoSync;
@property (nonatomic, assign) NSInteger autoSyncThreshold;
@property (nonatomic, assign) BOOL batchSync;
@property (nonatomic, assign) NSInteger batchSize;
@property (nonatomic, assign) NSInteger maxDaysToPersist;
@property (nonatomic, assign) NSInteger maxRecordsToPersist;
@property (nonatomic, assign) double httpTimeout;

@property (nonatomic, copy, nullable) NSString *url;
@property (nonatomic, copy, nullable) NSString *method;
@property (nonatomic, copy, nullable) NSString *httpRootProperty;
@property (nonatomic, copy, nullable) NSDictionary<NSString *, NSString *> *headers;
@property (nonatomic, copy, nullable) NSDictionary<NSString *, NSString *> *params;

+ (instancetype)sharedInstance;

- (instancetype)initWithDictionary:(nullable NSDictionary *)dict;
- (void)updateWithDictionary:(NSDictionary *)dict;
- (CLLocationAccuracy)clDesiredAccuracy;
- (NSTimeInterval)stopTimeoutSeconds;
- (double)calculateDistanceFilter:(double)speed;
- (NSDictionary<NSString *, id> *)toDictionary;
- (void)persistToDisk;
- (void)loadFromDisk;

@end

NS_ASSUME_NONNULL_END

