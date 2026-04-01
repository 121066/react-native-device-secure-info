/**
 * react-native-device-secure-info 示例 App
 * 演示如何使用设备安全信息原生模块
 */

import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

// 从插件入口引入
import { getDeviceInfo, type DeviceSecureInfo } from './src';

function App(): React.JSX.Element {
  const [deviceInfo, setDeviceInfo] = useState<DeviceSecureInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDeviceInfo = async () => {
    setLoading(true);
    setError(null);
    try {
      const info = await getDeviceInfo();
      setDeviceInfo(info);
    } catch (err: any) {
      setError(err.message || '获取设备信息失败');
      console.error('获取设备信息失败:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeviceInfo();
  }, []);

  const formatBytes = (bytes: number): string => {
    if (bytes < 0) return '未知';
    const gb = bytes / (1024 * 1024 * 1024);
    if (gb >= 1) return `${gb.toFixed(2)} GB`;
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  const renderInfoRow = (label: string, value: string | number | boolean) => (
    <View style={styles.infoRow} key={label}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{String(value)}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 标题 */}
        <View style={styles.header}>
          <Text style={styles.title}>📱 Device Secure Info</Text>
          <Text style={styles.subtitle}>react-native-device-secure-info 插件演示</Text>
        </View>

        {/* 刷新按钮 */}
        <TouchableOpacity style={styles.refreshButton} onPress={fetchDeviceInfo}>
          <Text style={styles.refreshButtonText}>
            {loading ? '加载中...' : '🔄 刷新设备信息'}
          </Text>
        </TouchableOpacity>

        {loading && <ActivityIndicator size="large" color="#e94560" style={styles.loader} />}

        {error && (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>❌ {error}</Text>
          </View>
        )}

        {deviceInfo && (
          <>
            {/* 基础设备信息 */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📋 基础设备信息</Text>
              {renderInfoRow('设备名称', deviceInfo.deviceName)}
              {renderInfoRow('系统名称', deviceInfo.systemName)}
              {renderInfoRow('系统版本', deviceInfo.systemVersion)}
              {renderInfoRow('设备品牌', deviceInfo.brand)}
              {renderInfoRow('制造商', deviceInfo.manufacturer)}
              {renderInfoRow('设备型号', deviceInfo.deviceModel)}
              {renderInfoRow('设备ID', deviceInfo.deviceId)}
              {renderInfoRow('运营商', deviceInfo.carrierName || '无')}
              {renderInfoRow('SDK版本', deviceInfo.sdkVersion)}
            </View>

            {/* 内存信息 */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>💾 内存信息</Text>
              {renderInfoRow('总内存', formatBytes(deviceInfo.totalMemory))}
              {renderInfoRow('可用内存', formatBytes(deviceInfo.availableMemory))}
              {renderInfoRow('已用内存', formatBytes(deviceInfo.usedMemory))}
              {renderInfoRow('内存使用率', `${deviceInfo.memoryUsagePercent}%`)}
              <View style={styles.progressBarContainer}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      width: `${Math.min(deviceInfo.memoryUsagePercent, 100)}%`,
                      backgroundColor:
                        deviceInfo.memoryUsagePercent > 80
                          ? '#e94560'
                          : deviceInfo.memoryUsagePercent > 60
                            ? '#f39c12'
                            : '#2ecc71',
                    },
                  ]}
                />
              </View>
            </View>

            {/* CPU 信息 */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>⚙️ CPU 信息</Text>
              {renderInfoRow('CPU架构', deviceInfo.cpuArchitecture)}
              {renderInfoRow('CPU核心数', deviceInfo.cpuCores)}
              {renderInfoRow(
                'CPU使用率',
                deviceInfo.cpuUsagePercent >= 0
                  ? `${deviceInfo.cpuUsagePercent.toFixed(1)}%`
                  : '获取失败',
              )}
            </View>

            {/* 电池信息 */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>🔋 电池信息</Text>
              {renderInfoRow(
                '电池电量',
                deviceInfo.batteryLevel >= 0 ? `${deviceInfo.batteryLevel}%` : '未知',
              )}
              {renderInfoRow('电池状态', deviceInfo.batteryState)}
              {renderInfoRow('正在充电', deviceInfo.isCharging ? '是 ⚡' : '否')}
              {deviceInfo.batteryLevel >= 0 && (
                <View style={styles.progressBarContainer}>
                  <View
                    style={[
                      styles.progressBar,
                      {
                        width: `${deviceInfo.batteryLevel}%`,
                        backgroundColor:
                          deviceInfo.batteryLevel > 50
                            ? '#2ecc71'
                            : deviceInfo.batteryLevel > 20
                              ? '#f39c12'
                              : '#e94560',
                      },
                    ]}
                  />
                </View>
              )}
            </View>
          </>
        )}

        {/* 使用说明 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📖 使用方式</Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
              {`import { getDeviceInfo } from\n  'react-native-device-secure-info';\n\nconst info = await getDeviceInfo();\nconsole.log(info.deviceName);\nconsole.log(info.batteryLevel);`}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 14,
    color: '#8888aa',
    marginTop: 4,
  },
  refreshButton: {
    backgroundColor: '#e94560',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  refreshButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  loader: {
    marginVertical: 20,
  },
  card: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e94560',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  infoLabel: {
    fontSize: 14,
    color: '#8888aa',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: '#ffffff',
    flex: 1,
    textAlign: 'right',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#2a2a4a',
    borderRadius: 4,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  errorCard: {
    backgroundColor: '#2d1b1b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e94560',
  },
  errorText: {
    color: '#e94560',
    fontSize: 14,
  },
  codeBlock: {
    backgroundColor: '#0f0f23',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  codeText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#2ecc71',
    lineHeight: 20,
  },
});

export default App;
