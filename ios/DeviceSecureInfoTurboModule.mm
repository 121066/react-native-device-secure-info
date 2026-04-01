// DeviceSecureInfoTurboModule.mm
// iOS 原生设备安全信息模块 - RN 新架构 TurboModule 版本
// 使用 .mm 扩展名（Objective-C++），新架构 TurboModule 需要 C++ 支持
// 包含设备基础信息、内存、CPU、电池信息

#import "DeviceSecureInfoTurboModule.h"
#import <UIKit/UIKit.h>
#import <CoreTelephony/CTTelephonyNetworkInfo.h>
#import <CoreTelephony/CTCarrier.h>
#import <sys/utsname.h>
#import <mach/mach.h>
#import <sys/sysctl.h>

// 新架构：Codegen 生成的头文件
// 名称来源于 package.json 中 codegenConfig.name = "DeviceSecureInfoSpec"
#ifdef RCT_NEW_ARCH_ENABLED
#import <DeviceSecureInfoSpec/DeviceSecureInfoSpec.h>
#endif

@implementation DeviceSecureInfoTurboModule

RCT_EXPORT_MODULE(DeviceSecureInfoModule);

+ (BOOL)requiresMainQueueSetup {
    return NO;
}

#pragma mark - 获取设备机型标识（如 iPhone14,2）
- (NSString *)getDeviceModel {
    struct utsname systemInfo;
    uname(&systemInfo);
    return [NSString stringWithCString:systemInfo.machine encoding:NSUTF8StringEncoding];
}

#pragma mark - 获取运营商名称
- (NSString *)getCarrierName {
    CTTelephonyNetworkInfo *networkInfo = [[CTTelephonyNetworkInfo alloc] init];
    
    if (@available(iOS 12.0, *)) {
        NSDictionary<NSString *, CTCarrier *> *carriers = networkInfo.serviceSubscriberCellularProviders;
        for (CTCarrier *carrier in carriers.allValues) {
            NSString *name = carrier.carrierName;
            if (name && name.length > 0) {
                return name;
            }
        }
    } else {
        CTCarrier *carrier = networkInfo.subscriberCellularProvider;
        if (carrier.carrierName) {
            return carrier.carrierName;
        }
    }
    
    return @"";
}

#pragma mark - 获取总物理内存（字节）
- (long long)getTotalMemory {
    return [NSProcessInfo processInfo].physicalMemory;
}

#pragma mark - 获取可用内存（字节）
- (long long)getAvailableMemory {
    vm_statistics64_data_t vmStats;
    mach_msg_type_number_t infoCount = HOST_VM_INFO64_COUNT;
    kern_return_t kernReturn = host_statistics64(mach_host_self(), HOST_VM_INFO64, (host_info64_t)&vmStats, &infoCount);
    
    if (kernReturn != KERN_SUCCESS) {
        return -1;
    }
    
    long long freeMemory = (long long)(vmStats.free_count + vmStats.inactive_count) * vm_page_size;
    return freeMemory;
}

#pragma mark - 获取 CPU 核心数
- (NSInteger)getCpuCores {
    return [NSProcessInfo processInfo].activeProcessorCount;
}

#pragma mark - 获取 CPU 架构
- (NSString *)getCpuArchitecture {
    #if defined(__arm64__)
        return @"arm64";
    #elif defined(__x86_64__)
        return @"x86_64";
    #elif defined(__arm__)
        return @"arm";
    #elif defined(__i386__)
        return @"i386";
    #else
        return @"unknown";
    #endif
}

#pragma mark - 获取 CPU 使用率（百分比）
- (double)getCpuUsagePercent {
    kern_return_t kr;
    mach_msg_type_number_t count;
    host_cpu_load_info_data_t cpuLoadInfo;
    
    count = HOST_CPU_LOAD_INFO_COUNT;
    kr = host_statistics(mach_host_self(), HOST_CPU_LOAD_INFO, (host_info_t)&cpuLoadInfo, &count);
    
    if (kr != KERN_SUCCESS) {
        return -1.0;
    }
    
    unsigned long long totalTicks = 0;
    for (int i = 0; i < CPU_STATE_MAX; i++) {
        totalTicks += cpuLoadInfo.cpu_ticks[i];
    }
    
    unsigned long long idleTicks = cpuLoadInfo.cpu_ticks[CPU_STATE_IDLE];
    
    if (totalTicks == 0) {
        return -1.0;
    }
    
    double usagePercent = ((double)(totalTicks - idleTicks) / (double)totalTicks) * 100.0;
    return usagePercent;
}

#pragma mark - 获取电池信息
- (NSDictionary *)getBatteryInfo {
    UIDevice *device = [UIDevice currentDevice];
    device.batteryMonitoringEnabled = YES;
    
    float batteryLevelRaw = device.batteryLevel;
    NSInteger batteryLevel = (batteryLevelRaw >= 0) ? (NSInteger)(batteryLevelRaw * 100) : -1;
    
    UIDeviceBatteryState state = device.batteryState;
    NSString *batteryState;
    BOOL isCharging = NO;
    
    switch (state) {
        case UIDeviceBatteryStateCharging:
            batteryState = @"charging";
            isCharging = YES;
            break;
        case UIDeviceBatteryStateFull:
            batteryState = @"full";
            isCharging = YES;
            break;
        case UIDeviceBatteryStateUnplugged:
            batteryState = @"discharging";
            break;
        default:
            batteryState = @"unknown";
            break;
    }
    
    return @{
        @"batteryLevel": @(batteryLevel),
        @"batteryState": batteryState,
        @"isCharging": @(isCharging),
    };
}

#pragma mark - 导出方法：获取设备信息（Promise 方式）
RCT_EXPORT_METHOD(getDeviceInfo:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
    @try {
        UIDevice *device = [UIDevice currentDevice];
        
        // ---- 基础设备信息 ----
        NSString *deviceName = device.name;
        NSString *systemVersion = device.systemVersion;
        NSString *brand = @"Apple";
        NSString *manufacturer = @"Apple";
        NSString *deviceId = device.identifierForVendor.UUIDString ?: @"unknown";
        NSString *carrierName = [self getCarrierName];
        NSString *deviceModel = [self getDeviceModel];
        
        // ---- 内存信息 ----
        long long totalMemory = [self getTotalMemory];
        long long availableMemory = [self getAvailableMemory];
        long long usedMemory = totalMemory - (availableMemory > 0 ? availableMemory : 0);
        NSInteger memoryUsagePercent = (totalMemory > 0) ? (NSInteger)((double)usedMemory / (double)totalMemory * 100) : 0;
        
        // ---- 电池信息 ----
        NSDictionary *batteryInfo = [self getBatteryInfo];
        
        NSMutableDictionary *deviceInfo = [NSMutableDictionary dictionaryWithDictionary:@{
            // 基础信息
            @"deviceName": deviceName ?: @"unknown",
            @"systemVersion": systemVersion ?: @"unknown",
            @"brand": brand,
            @"manufacturer": manufacturer,
            @"deviceId": deviceId,
            @"carrierName": carrierName ?: @"",
            @"sdkVersion": @(__IPHONE_OS_VERSION_MAX_ALLOWED / 10000),
            @"deviceModel": deviceModel ?: @"unknown",
            @"systemName": device.systemName ?: @"iOS",
            
            // 内存信息
            @"totalMemory": @(totalMemory),
            @"availableMemory": @(availableMemory),
            @"usedMemory": @(usedMemory),
            @"memoryUsagePercent": @(memoryUsagePercent),
            
            // CPU 信息
            @"cpuArchitecture": [self getCpuArchitecture],
            @"cpuCores": @([self getCpuCores]),
            @"cpuUsagePercent": @([self getCpuUsagePercent]),
            
            // 电池信息
            @"batteryLevel": batteryInfo[@"batteryLevel"],
            @"batteryState": batteryInfo[@"batteryState"],
            @"isCharging": batteryInfo[@"isCharging"],
        }];
        
        resolve(deviceInfo);
    } @catch (NSException *exception) {
        reject(@"DEVICE_INFO_ERROR",
               [NSString stringWithFormat:@"获取设备信息失败: %@", exception.reason],
               nil);
    }
}

// ======================== 新架构核心：C++ TurboModule 桥接 ========================
// 只在新架构下编译 getTurboModule 方法
#ifdef RCT_NEW_ARCH_ENABLED
- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
    return std::make_shared<facebook::react::NativeDeviceSecureInfoSpecJSI>(params);
}
#endif

@end
