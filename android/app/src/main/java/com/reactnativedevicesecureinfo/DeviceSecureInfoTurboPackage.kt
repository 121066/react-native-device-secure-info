package com.reactnativedevicesecureinfo

// Android 新架构 TurboModule Package
// 使用 TurboReactPackage 替代传统 ReactPackage，支持懒加载

import com.facebook.react.TurboReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

/**
 * 新架构下的 TurboReactPackage
 * 提供模块懒加载（按需创建），性能优于旧架构的 ReactPackage
 */
class DeviceSecureInfoTurboPackage : TurboReactPackage() {

    /**
     * 按需创建模块实例（懒加载）
     * 旧架构 ReactPackage 的 createNativeModules 会一次性创建所有模块
     */
    override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? {
        return when (name) {
            DeviceSecureInfoTurboModule.NAME -> DeviceSecureInfoTurboModule(reactContext)
            else -> null
        }
    }

    /**
     * 提供模块元信息，框架据此决定何时实例化模块
     */
    override fun getReactModuleInfoProvider(): ReactModuleInfoProvider {
        return ReactModuleInfoProvider {
            mapOf(
                DeviceSecureInfoTurboModule.NAME to ReactModuleInfo(
                    DeviceSecureInfoTurboModule.NAME,   // 模块名
                    DeviceSecureInfoTurboModule.NAME,   // 类名
                    false,                               // canOverrideExistingModule
                    false,                               // needsEagerInit（false = 懒加载）
                    false,                               // isCxxModule
                    true                                 // isTurboModule（标记为 TurboModule）
                )
            )
        }
    }
}
