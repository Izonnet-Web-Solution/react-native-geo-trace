/**
 * GeoTraceLicenseManager.h
 *
 * Runtime lifecycle manager for offline cryptographic licensing on iOS.
 * GeoTrace Mobile SDK.
 */

#import <Foundation/Foundation.h>
#import "GeoTraceLicenseResult.h"

NS_ASSUME_NONNULL_BEGIN

@interface GeoTraceLicenseManager : NSObject

/**
 * Shared singleton instance.
 */
+ (instancetype)sharedInstance;

/**
 * Initializes or updates license from programmatic string or persistent cache / Info.plist fallback.
 * Valid programmatic licenses are cached in NSUserDefaults so they persist across app restarts.
 *
 * @param licenseKey Optional compact license string (from JS ready({ license })).
 */
- (void)initializeWithLicense:(nullable NSString *)licenseKey;

/**
 * Current license verification result.
 */
@property (nonatomic, strong, readonly) GeoTraceLicenseResult *currentResult;

/**
 * Returns YES if tracking is permitted (Valid license with 'core' entitlement, or Debug evaluation mode).
 */
- (BOOL)isTrackingAuthorized;

/**
 * Returns a dictionary formatted for React Native bridge consumption.
 */
- (NSDictionary *)getLicenseStatusDictionary;

/**
 * Shows/hides floating evaluation banner on top of keyWindow in DEBUG builds.
 */
- (void)showEvaluationBannerIfNeeded;

/**
 * Resets cached instance state (primarily for testing).
 */
- (void)resetForTesting;

@end

NS_ASSUME_NONNULL_END
