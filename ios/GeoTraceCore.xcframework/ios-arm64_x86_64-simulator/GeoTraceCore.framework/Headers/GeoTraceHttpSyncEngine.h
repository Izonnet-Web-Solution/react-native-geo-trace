#import <Foundation/Foundation.h>
#import "GeoTraceConfig.h"

NS_ASSUME_NONNULL_BEGIN

@class GeoTraceHttpSyncEngine;

@protocol GeoTraceHttpSyncEngineDelegate <NSObject>
@optional
- (void)httpSyncEngine:(GeoTraceHttpSyncEngine *)engine
       didUpdateStatus:(NSDictionary *)syncStatus;
@end

/**
 * Resilient background HTTP synchronizer managing locked SQLite batches,
 * Apple background execution budgets, retry rollbacks, and cloud ingestion.
 */
@interface GeoTraceHttpSyncEngine : NSObject

@property (nonatomic, weak, nullable) id<GeoTraceHttpSyncEngineDelegate> delegate;
@property (nonatomic, readonly) BOOL isSyncing;

+ (instancetype)sharedInstance;

/**
 * Manually or automatically flushes pending locked batches to the remote server.
 */
- (void)syncWithCompletion:(nullable void (^)(BOOL success, NSInteger uploadedCount, NSInteger remainingCount, NSError * _Nullable error))completion;

@end

NS_ASSUME_NONNULL_END
