#import <Foundation/Foundation.h>
#import "GeoTraceLocationDAO.h"
#import "GeoTraceConfig.h"

NS_ASSUME_NONNULL_BEGIN

@class GeoTraceDataStore;

@protocol GeoTraceDataStoreDelegate <NSObject>
@optional
- (void)dataStore:(GeoTraceDataStore *)dataStore didPersistRecord:(GeoTraceLocationRecord *)record totalPending:(NSInteger)pendingCount;
@end

/**
 * Storage queue orchestrator managing asynchronous location persistence,
 * retention pruning policies, and triggering automatic HTTP sync flushes.
 */
@interface GeoTraceDataStore : NSObject

@property (nonatomic, weak, nullable) id<GeoTraceDataStoreDelegate> delegate;
@property (nonatomic, strong, readonly) GeoTraceLocationDAO *dao;

+ (instancetype)sharedInstance;

/**
 * Asynchronously stores incoming formatted location data into SQLite.
 * Automatically checks auto-sync thresholds and triggers upload if configured.
 */
- (void)persistLocationData:(NSDictionary *)locationData
                 completion:(nullable void(^)(BOOL success, NSInteger pendingCount))completion;

- (NSInteger)getPendingCount;
- (NSInteger)getTotalCount;
- (NSArray<NSDictionary *> *)getLocationsWithQuery:(nullable NSDictionary *)query;
- (BOOL)destroyLocationWithUuid:(NSString *)uuid;
- (BOOL)clear;

@end

NS_ASSUME_NONNULL_END
