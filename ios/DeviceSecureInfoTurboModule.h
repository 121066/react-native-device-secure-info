// DeviceSecureInfoTurboModule.h
// iOS 原生设备安全信息模块 - RN 新架构 TurboModule 版本

#import <React/RCTBridgeModule.h>

#ifdef RCT_NEW_ARCH_ENABLED
#import <ReactCommon/RCTTurboModule.h>
#import <DeviceSecureInfoSpec/DeviceSecureInfoSpec.h>

// 新架构：遵循 Codegen 生成的 NativeDeviceSecureInfoSpec 协议
// 该协议由 Codegen 根据 src/NativeDeviceSecureInfo.ts 自动生成
// 协议已包含 RCTBridgeModule 和 RCTTurboModule
@interface DeviceSecureInfoTurboModule : NSObject <NativeDeviceSecureInfoSpec>
#else
// 旧架构：仅遵循 RCTBridgeModule 协议
@interface DeviceSecureInfoTurboModule : NSObject <RCTBridgeModule>
#endif

@end
