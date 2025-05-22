declare module 'react-native-switch-pro' {
  import { ComponentClass } from 'react';
  import { StyleProp, ViewStyle, AccessibilityProps, AccessibilityRole } from 'react-native';

  export interface SwitchProProps extends Omit<AccessibilityProps, 'accessibilityRole'> {
    width?: number;
    height?: number;
    value?: boolean;
    disabled?: boolean;
    circleSize?: number;
    backgroundActive?: string;
    backgroundInactive?: string;
    circleActiveColor?: string;
    circleInActiveColor?: string;
    circleColorActive?: string;
    circleColorInactive?: string;
    onSyncPress?: (value: boolean) => void;
    style?: StyleProp<ViewStyle>;
    accessibilityLabel?: string;
    accessibilityHint?: string;
    accessibilityRole?: AccessibilityRole;
  }

  const SwitchPro: ComponentClass<SwitchProProps>;
  export default SwitchPro;
} 