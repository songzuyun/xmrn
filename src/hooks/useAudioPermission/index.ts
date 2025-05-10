import { useCallback } from 'react';
import { Platform, PermissionsAndroid } from 'react-native';

export type AudioPermissionStatus = 'granted' | 'denied' | 'never_ask_again';

export const useAudioPermission = () => {
  // 检查录音权限
  const checkPermission = useCallback(async (): Promise<AudioPermissionStatus> => {
    if (Platform.OS !== 'android') return 'granted';
    const result = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
    return result ? 'granted' : 'denied';
  }, []);

  // 请求录音权限
  const requestPermission = useCallback(async (): Promise<AudioPermissionStatus> => {
    if (Platform.OS !== 'android') return 'granted';
    const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
    if (result === PermissionsAndroid.RESULTS.GRANTED) return 'granted';
    if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) return 'never_ask_again';
    return 'denied';
  }, []);

  return { checkPermission, requestPermission };
}; 