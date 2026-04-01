module.exports = {
  dependency: {
    platforms: {
      android: {
        sourceDir: './android',
        packageImportPath: 'import com.reactnativedevicesecureinfo.DeviceSecureInfoPackage;',
      },
      ios: {
        podspecPath: './react-native-device-secure-info.podspec',
      },
    },
  },
};
