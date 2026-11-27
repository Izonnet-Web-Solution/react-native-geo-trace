#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * Model representing a single persisted location breadcrumb row in SQLite.
 */
@interface GeoTraceLocationRecord : NSObject

@property (nonatomic, assign) int64_t rowId;
@property (nonatomic, copy) NSString *uuid;
@property (nonatomic, assign) double timestamp;
@property (nonatomic, copy) NSString *jsonPayload;
@property (nonatomic, assign) BOOL isLocked;
@property (nonatomic, assign) double createdAt;

- (instancetype)initWithRowId:(int64_t)rowId
                         uuid:(NSString *)uuid
                    timestamp:(double)timestamp
                  jsonPayload:(NSString *)jsonPayload
                     isLocked:(BOOL)isLocked
                    createdAt:(double)createdAt;

+ (nullable instancetype)recordWithLocationData:(NSDictionary *)locationData;

- (nullable NSDictionary *)toLocationPointDictionary;

@end

NS_ASSUME_NONNULL_END

