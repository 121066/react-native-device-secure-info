package com.reactnativedevicesecureinfo

// 旧架构 ReactPackage —— 用于注册 DeviceSecureInfoModule 到 Bridge

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

/**
 * 旧架构下的 ReactPackage
 * 在 MainApplication 的 getPackages() 中注册
 */
class DeviceSecureInfoPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): MutableList<NativeModule> {
        return mutableListOf(DeviceSecureInfoModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): MutableList<ViewManager<*, *>> {
        return mutableListOf()
    }
}
