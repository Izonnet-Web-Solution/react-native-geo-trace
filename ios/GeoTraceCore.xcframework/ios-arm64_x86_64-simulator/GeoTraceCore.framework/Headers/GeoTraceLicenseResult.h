/**
 * GeoTraceLicenseResult.h
 *
 * Result model for offline cryptographic license verification on iOS.
 * GeoTrace Mobile SDK.
 */

#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

typedef NS_ENUM(NSInteger, GeoTraceLicenseStatus) {
    GeoTraceLicenseStatusActive = 0,
    GeoTraceLicenseStatusExpired = 1,
    GeoTraceLicenseStatusNotYetValid = 2,
    GeoTraceLicenseStatusPlatformMismatch = 3,
    GeoTraceLicenseStatusAppIdMismatch = 4,
    GeoTraceLicenseStatusVersionExceeded = 5,
    GeoTraceLicenseStatusInvalidSignature = 6,
    GeoTraceLicenseStatusMalformed = 7,
    GeoTraceLicenseStatusMissing = 8
};

@interface GeoTraceLicenseResult : NSObject

@property (nonatomic, readonly) BOOL isValid;
@property (nonatomic, readonly) GeoTraceLicenseStatus status;
@property (nonatomic, readonly, copy, nullable) NSString *appId;
@property (nonatomic, readonly, copy, nullable) NSString *customer;
@property (nonatomic, readonly, copy, nullable) NSString *order;
@property (nonatomic, readonly, copy, nullable) NSString *tier;
@property (nonatomic, readonly, strong, nullable) NSArray<NSString *> *entitlements;
@property (nonatomic, readonly) NSInteger maxBuildStamp;
@property (nonatomic, readonly) NSInteger exp;
@property (nonatomic, readonly, copy, nullable) NSString *errorMessage;

- (instancetype)initWithValid:(BOOL)isValid
                       status:(GeoTraceLicenseStatus)status
                        appId:(nullable NSString *)appId
                     customer:(nullable NSString *)customer
                        order:(nullable NSString *)order
                         tier:(nullable NSString *)tier
                 entitlements:(nullable NSArray<NSString *> *)entitlements
                maxBuildStamp:(NSInteger)maxBuildStamp
                          exp:(NSInteger)exp
                 errorMessage:(nullable NSString *)errorMessage;

+ (instancetype)activeWithAppId:(NSString *)appId
                       customer:(NSString *)customer
                          order:(NSString *)order
                           tier:(NSString *)tier
                   entitlements:(NSArray<NSString *> *)entitlements
                  maxBuildStamp:(NSInteger)maxBuildStamp
                            exp:(NSInteger)exp;

+ (instancetype)failureWithStatus:(GeoTraceLicenseStatus)status
                     errorMessage:(NSString *)errorMessage;

- (BOOL)hasEntitlement:(NSString *)entitlement;

@end

NS_ASSUME_NONNULL_END
