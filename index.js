import 'react-native-gesture-handler'
import { AppRegistry, LogBox, NativeModules } from 'react-native'
import App from './App'
import pkgJson from './package.json'
import { disableYellowBox, disableFontScaling } from '@xmly/rn-utils'

// RN 页面加载最开始
NativeModules.LoadTime?.trace('enterRnPage')

disableYellowBox()
disableFontScaling()

LogBox.ignoreAllLogs()

if (__DEV__) {
  const LaunchPerformance = require('@xmly/react-native-launch-performance')
  const flipper = require('react-native-flipper')
  LaunchPerformance.default.loadPlugin(flipper.addPlugin)
}

AppRegistry.registerComponent(pkgJson.bundleName, () => App)
