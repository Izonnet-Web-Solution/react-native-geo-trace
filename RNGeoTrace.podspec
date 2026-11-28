require 'json'

package_file = File.join(__dir__, 'package.json')
package = File.exist?(package_file) ? JSON.parse(File.read(package_file)) : {
  "name" => "react-native-geo-trace",
  "version" => "1.0.1",
  "description" => "Production-grade background path tracker for React Native",
  "license" => "SEE LICENSE IN LICENSE",
  "author" => "GeoTrace <info@izonnet.com>"
}

Pod::Spec.new do |s|
  s.name         = "RNGeoTrace"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"] || "mailto:info@izonnet.com"
  s.license      = { :type => "Commercial", :file => "LICENSE" }
  s.authors      = package["author"] || "GeoTrace <info@izonnet.com>"
  ios_min_version = defined?(min_ios_version_supported) ? min_ios_version_supported : "15.0"
  s.platforms    = { :ios => ios_min_version }
  s.source       = { :git => "https://github.com/Izonnet-Web-Solution/react-native-geo-trace.git", :tag => "#{s.version}" }

  s.source_files = "ios/Bridge/**/*.{h,m,mm}"
  s.resource_bundles = { 'RNGeoTrace_privacy' => ['ios/PrivacyInfo.xcprivacy'] }
  s.vendored_frameworks = "ios/GeoTraceCore.xcframework"
  s.requires_arc = true

  s.static_framework    = true

  s.frameworks   = "CoreLocation", "CoreMotion", "UIKit", "Foundation", "Network"
  s.libraries    = "sqlite3"

  # React Native dependencies:
  # - For RN >= 0.71, use the helper which wires up React-Core, ReactCodegen, etc.
  # - For older RN, fall back to React-Core manually.
  if defined?(install_modules_dependencies)
    install_modules_dependencies(s)
  else
    s.dependency "React-Core"
  end
end
