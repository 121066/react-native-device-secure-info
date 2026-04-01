// NativeDeviceSecureInfo.ts
// RN 新架构 TurboModule Spec 定义
// 文件名必须以 Native 开头，用于 Codegen 自动生成接口代码

import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

/**
 * 设备安全信息接口（Codegen 要求返回类型必须显式定义）
 */
export interface DeviceSecureInfo {
  // ---- 基础设备信息 ----
  /** 设备名称（如 "iPhone 15 Pro"） */
  deviceName: string;
  /** 系统版本号（如 "17.4.1" / "14"） */
  systemVersion: string;
  /** 设备品牌（如 "Apple" / "Samsung"） */
  brand: string;
  /** 制造商（如 "Apple" / "Xiaomi"） */
  manufacturer: string;
  /** 设备唯一标识（iOS: identifierForVendor, Android: ANDROID_ID） */
  deviceId: string;
  /** 运营商名称（如 "中国移动"） */
  carrierName: string;
  /** SDK 版本号 */
  sdkVersion: number;
  /** 设备型号（如 "iPhone14,2" / "oriole"） */
  deviceModel: string;
  /** 系统名称（如 "iOS" / "Android"） */
  systemName: string;

  // ---- 内存信息 ----
  /** 总内存（字节） */
  totalMemory: number;
  /** 可用内存（字节） */
  availableMemory: number;
  /** 已使用内存（字节） */
  usedMemory: number;
  /** 内存使用百分比 */
  memoryUsagePercent: number;

  // ---- CPU 信息 ----
  /** CPU 架构（如 "arm64-v8a"、"arm64e"、"arm64"） */
  cpuArchitecture: string;
  /** CPU 核心数 */
  cpuCores: number;
  /** CPU 使用率百分比 */
  cpuUsagePercent: number;

  // ---- 电池信息 ----
  /** 电池电量百分比（0-100，-1 表示未知） */
  batteryLevel: number;
  /** 电池状态（"charging" / "discharging" / "full" / "unknown"） */
  batteryState: string;
  /** 是否正在充电 */
  isCharging: boolean;
}

/**
 * TurboModule 规范接口
 * 新架构下由 Codegen 生成对应的原生接口
 */
export interface Spec extends TurboModule {
  getDeviceInfo(): Promise<DeviceSecureInfo>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('DeviceSecureInfoModule');
