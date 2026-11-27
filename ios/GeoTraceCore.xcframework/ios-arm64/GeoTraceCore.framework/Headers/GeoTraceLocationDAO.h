#import <Foundation/Foundation.h>
#import "GeoTraceLocationRecord.h"

NS_ASSUME_NONNULL_BEGIN

/**
 * Pure C SQLite3 Data Access Object (DAO) providing high-concurrency offline persistence
 * and atomic Two-Phase Locking (2PL) for HTTP batch synchronization.
 */
@interface GeoTraceLocationDAO : NSObject

+ (instancetype)sharedInstance;

/**
 * Inserts a single location record into the SQLite database.
 * Returns the generated row ID, or -1 on failure.
 */
- (int64_t)insertRecord:(GeoTraceLocationRecord *)record;

/**
 * Atomically queries up to 'limit' unlocked records (locked = 0),
 * marks them locked = 1 in the same transaction, and returns them for transmission.
 */
- (NSArray<GeoTraceLocationRecord *> *)lockBatchWithLimit:(NSInteger)limit order:(NSString *)order;

/**
 * Unlocks previously locked records back to available status (locked = 0).
 * Invoked when an HTTP upload fails or times out.
 */
- (BOOL)unlockBatchWithIds:(NSArray<NSNumber *> *)ids;

/**
 * Resets all locked records back to unlocked state.
 * Invoked upon app startup / engine initialization to recover from crashes.
 */
- (BOOL)unlockAll;

/**
 * Permanently deletes successfully uploaded records by their row IDs.
 */
- (BOOL)destroyBatchWithIds:(NSArray<NSNumber *> *)ids;

/**
 * Deletes a single location record by its UUID.
 */
- (BOOL)destroyByUuid:(NSString *)uuid;

/**
 * Purges all location records from the local SQLite database.
 */
- (BOOL)destroyAll;

/**
 * Returns count of unsynced, unlocked records currently awaiting upload.
 */
- (NSInteger)getPendingCount;

/**
 * Returns total count of all records stored in the SQLite database.
 */
- (NSInteger)getTotalCount;

/**
 * Queries location point dictionaries according to limit and sort order.
 */
- (NSArray<NSDictionary *> *)getLocationsWithLimit:(NSInteger)limit order:(NSString *)order;

/**
 * Automatically prunes old records exceeding max age in days or max database capacity.
 */
- (void)pruneWithMaxDays:(NSInteger)maxDays maxRecords:(NSInteger)maxRecords;

@end

NS_ASSUME_NONNULL_END

