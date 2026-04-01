/**
 * react-native-device-secure-info
 *
 * 获取设备安全信息的 React Native 原生模块
 * 同时支持新架构（TurboModule）和旧架构（Bridge）
 *
 * 使用方式：
 * ```ts
 * import { getDeviceInfo } from 'react-native-device-secure-info';
 *
 * const info = await getDeviceInfo();
 * console.log(info.deviceName, info.batteryLevel);
 * ```
 */

import { NativeModules, Platform } from 'react-native';
import type { DeviceSecureInfo } from './NativeDeviceSecureInfo';

// 导出类型供外部使用
export type { DeviceSecureInfo } from './NativeDeviceSecureInfo';

// ===================================================================
// 自动选择模块：优先新架构 TurboModule，回退旧架构 Bridge
// ===================================================================

const isTurboModuleEnabled = !!(global as any).__turboModuleProxy;

/**
 * 获取原生模块实例
 * - 新架构：通过 TurboModuleRegistry 获取（import 时自动触发）
 * - 旧架构：通过 NativeModules.DeviceSecureInfoModule 获取
 */
function getDeviceSecureInfoModule() {
  if (isTurboModuleEnabled) {
    // 新架构：使用 TurboModule
    try {
      return require('./NativeDeviceSecureInfo').default;
    } catch (e) {
      console.warn(
        '[react-native-device-secure-info] TurboModule not available, falling back to Bridge module',
      );
    }
  }

  // 旧架构：使用 NativeModules (Bridge)
  const { DeviceSecureInfoModule } = NativeModules;
  if (!DeviceSecureInfoModule) {
    throw new Error(
      '[react-native-device-secure-info] Native module not found. ' +
        'Please make sure the native module is properly linked:\n' +
        '  - Android: Check MainApplication.kt/MainApplication.java\n' +
        '  - iOS: Run `cd ios && pod install`\n' +
        `  - Platform: ${Platform.OS}`,
    );
  }
  return DeviceSecureInfoModule;
}

// 缓存模块实例
const DeviceSecureInfoNativeModule = getDeviceSecureInfoModule();

/**
 * 获取设备安全信息
 *
 * 返回设备的基础信息、内存信息、CPU 信息和电池信息
 *
 * @returns {Promise<DeviceSecureInfo>} 设备信息对象
 *
 * @example
 * ```tsx
 * import { getDeviceInfo } from 'react-native-device-secure-info';
 *
 * async function fetchInfo() {
 *   const info = await getDeviceInfo();
 *   console.log('设备名:', info.deviceName);
 *   console.log('系统:', info.systemName, info.systemVersion);
 *   console.log('电量:', info.batteryLevel + '%');
 *   console.log('内存使用:', info.memoryUsagePercent + '%');
 *   console.log('CPU核心:', info.cpuCores);
 * }
 * ```
 */
export function getDeviceInfo(): Promise<DeviceSecureInfo> {
  return DeviceSecureInfoNativeModule.getDeviceInfo();
}

/**
 * 默认导出模块实例（高级用法）
 */
export default DeviceSecureInfoNativeModule;
