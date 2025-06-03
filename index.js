import 'react-native-gesture-handler'
import { AppRegistry, LogBox, NativeModules } from 'react-native'
import App from './App'
import pkgJson from './package.json'
import { disableYellowBox, disableFontScaling } from '@xmly/rn-utils'
import NativeLoadTime from './src/specs/NativeLoadTime'

// RN 页面加载最开始
NativeLoadTime.trace('enterRnPage')

disableYellowBox()
disableFontScaling()

// 只忽略特定警告，而不是所有日志
LogBox.ignoreLogs([
  'ViewPropTypes will be removed',
  'ColorPropType will be removed',
  'Sending `onAnimatedValueUpdate` with no listeners registered',
  'Non-serializable values were found in the navigation state',
]);

if (__DEV__) {
  const LaunchPerformance = require('@xmly/react-native-launch-performance')
  const flipper = require('react-native-flipper')
  LaunchPerformance.default.loadPlugin(flipper.addPlugin)
}

AppRegistry.registerComponent(pkgJson.bundleName, () => App)
