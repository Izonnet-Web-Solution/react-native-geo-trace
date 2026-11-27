module.exports = {
  dependency: {
    platforms: {
      android: {
        sourceDir: './android',
        packageImportPath: 'import com.geotrace.tracker.bridge.PathTrackerPackage;',
        packageInstance: 'new PathTrackerPackage()',
      },
      ios: {},
    },
  },
};
