package com.reactnativedevicesecureinfo

// Android 新架构（TurboModule）设备安全信息模块

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import android.os.Build
import android.provider.Settings
import android.telephony.TelephonyManager
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.WritableNativeMap
import com.facebook.react.bridge.Promise
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.turbomodule.core.interfaces.TurboModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReactContextBaseJavaModule
import java.io.RandomAccessFile

/**
 * 设备安全信息原生模块（新架构 TurboModule 版本）
 *
 * 使用 @ReactModule 注解声明模块名
 * 继承 ReactContextBaseJavaModule 并实现 TurboModule 接口
 * 新架构下通过 TurboReactPackage 的懒加载机制按需创建
 */
@ReactModule(name = DeviceSecureInfoTurboModule.NAME)
class DeviceSecureInfoTurboModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), TurboModule {

    companion object {
        const val NAME = "DeviceSecureInfoModule"
    }

    override fun getName(): String = NAME

    /**
     * 获取完整的设备安全信息
     */
    @ReactMethod
    fun getDeviceInfo(promise: Promise) {
        try {
            val context = reactApplicationContext
            val telephonyManager =
                context.getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager

            val deviceInfo: WritableMap = WritableNativeMap()

            // ---- 基础设备信息 ----
            deviceInfo.putString("deviceName", Build.MODEL)
            deviceInfo.putString("systemVersion", Build.VERSION.RELEASE)
            deviceInfo.putString("brand", Build.BRAND)
            deviceInfo.putString("manufacturer", Build.MANUFACTURER)
            deviceInfo.putString(
                "deviceId",
                Settings.Secure.getString(context.contentResolver, Settings.Secure.ANDROID_ID)
            )
            deviceInfo.putString("carrierName", telephonyManager.networkOperatorName)
            deviceInfo.putInt("sdkVersion", Build.VERSION.SDK_INT)
            deviceInfo.putString("deviceModel", Build.DEVICE)
            deviceInfo.putString("systemName", "Android")

            // ---- 内存信息 ----
            val activityManager =
                context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val memoryInfo = ActivityManager.MemoryInfo()
            activityManager.getMemoryInfo(memoryInfo)

            val totalMemory = memoryInfo.totalMem
            val availableMemory = memoryInfo.availMem
            val usedMemory = totalMemory - availableMemory
            val memoryUsagePercent = if (totalMemory > 0) {
                (usedMemory.toDouble() / totalMemory.toDouble() * 100).toInt()
            } else 0

            deviceInfo.putDouble("totalMemory", totalMemory.toDouble())
            deviceInfo.putDouble("availableMemory", availableMemory.toDouble())
            deviceInfo.putDouble("usedMemory", usedMemory.toDouble())
            deviceInfo.putInt("memoryUsagePercent", memoryUsagePercent)

            // ---- CPU 信息 ----
            deviceInfo.putString(
                "cpuArchitecture",
                Build.SUPPORTED_ABIS.firstOrNull() ?: "unknown"
            )
            deviceInfo.putInt("cpuCores", Runtime.getRuntime().availableProcessors())
            deviceInfo.putDouble("cpuUsagePercent", getCpuUsagePercent())

            // ---- 电池信息 ----
            val batteryIntent =
                context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
            if (batteryIntent != null) {
                val level = batteryIntent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
                val scale = batteryIntent.getIntExtra(BatteryManager.EXTRA_SCALE, -1)
                val batteryLevel = if (level >= 0 && scale > 0) {
                    (level.toDouble() / scale.toDouble() * 100).toInt()
                } else -1

                val status = batteryIntent.getIntExtra(BatteryManager.EXTRA_STATUS, -1)
                val isCharging = status == BatteryManager.BATTERY_STATUS_CHARGING ||
                    status == BatteryManager.BATTERY_STATUS_FULL
                val batteryState = when (status) {
                    BatteryManager.BATTERY_STATUS_CHARGING -> "charging"
                    BatteryManager.BATTERY_STATUS_DISCHARGING -> "discharging"
                    BatteryManager.BATTERY_STATUS_FULL -> "full"
                    BatteryManager.BATTERY_STATUS_NOT_CHARGING -> "discharging"
                    else -> "unknown"
                }

                deviceInfo.putInt("batteryLevel", batteryLevel)
                deviceInfo.putString("batteryState", batteryState)
                deviceInfo.putBoolean("isCharging", isCharging)
            } else {
                deviceInfo.putInt("batteryLevel", -1)
                deviceInfo.putString("batteryState", "unknown")
                deviceInfo.putBoolean("isCharging", false)
            }

            promise.resolve(deviceInfo)
        } catch (e: Exception) {
            promise.reject("DEVICE_INFO_ERROR", "获取设备信息失败: ${e.message}", e)
        }
    }

    /**
     * 读取 /proc/stat 获取 CPU 使用率
     */
    private fun getCpuUsagePercent(): Double {
        try {
            val reader1 = RandomAccessFile("/proc/stat", "r")
            val line1 = reader1.readLine()
            reader1.close()

            Thread.sleep(100)

            val reader2 = RandomAccessFile("/proc/stat", "r")
            val line2 = reader2.readLine()
            reader2.close()

            val cpu1 = parseCpuLine(line1)
            val cpu2 = parseCpuLine(line2)

            if (cpu1 != null && cpu2 != null) {
                val totalDiff = cpu2.total - cpu1.total
                val idleDiff = cpu2.idle - cpu1.idle
                if (totalDiff > 0) {
                    return ((totalDiff - idleDiff).toDouble() / totalDiff.toDouble() * 100)
                }
            }
        } catch (e: Exception) {
            // /proc/stat 可能在某些设备上无法读取
        }
        return -1.0
    }

    private data class CpuStat(val total: Long, val idle: Long)

    private fun parseCpuLine(line: String): CpuStat? {
        val parts = line.trim().split("\\s+".toRegex())
        if (parts.size < 5 || parts[0] != "cpu") return null
        val values = parts.drop(1).map { it.toLongOrNull() ?: 0L }
        val total = values.sum()
        val idle = values.getOrElse(3) { 0L }
        return CpuStat(total, idle)
    }
}
