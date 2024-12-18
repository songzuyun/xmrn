import 'react-native-gesture-handler'
import { AppRegistry, LogBox } from 'react-native'
import App from './App'
import pkgJson from './package.json'

import { disableYellowBox, disableFontScaling } from '@xmly/rn-utils'
disableYellowBox()
disableFontScaling()

LogBox.ignoreAllLogs()

if (__DEV__) {
  const LaunchPerformance = require('@xmly/react-native-launch-performance')
  const flipper = require('react-native-flipper')
  LaunchPerformance.default.loadPlugin(flipper.addPlugin)
}

AppRegistry.registerComponent(pkgJson.bundleName, () => App)
