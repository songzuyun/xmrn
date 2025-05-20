const bigScreenFuncName = [
  'xmUIFix',
  'xmUIPic',
  'xmUIFont',
  'xmUIIcon',
  'xmUIHSpace',
  'xmUIVSpace',
  'xmUIEle',
]
const config = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'import',
      {
        libraryName: '@xmly/rn-sdk',
        libraryDirectory: 'dist',
        transformToDefaultImport: false,
        camel2DashComponentName: false,
        customName: (name, file) => {
          if (name === 'XMAppVersionHelper') {
            return `@xmly/rn-sdk/dist/AppVersionManager/utils/${name}`
          }
          if (name === 'WithXMAppVersion' || name === 'XMAppVersionProvider') {
            return `@xmly/rn-sdk/dist/AppVersionManager/${name}`
          }
          if (name === 'RNOpen' || name === 'Open' || name === 'ProductType') {
            return '@xmly/rn-sdk/dist/Page/index'
          }
          if (name === 'RootViewManager') {
            return `@xmly/rn-sdk/dist/RootView/${name}`
          }
          if (name === 'withDarkMode') {
            return `@xmly/rn-sdk/dist/DarkMode/${name}`
          }
          return `@xmly/rn-sdk/dist/${name}`
        },
      },
      '@xmly/rn-sdk',
    ],
    [
      'import',
      {
        libraryName: '@xmly/rn-utils',
        libraryDirectory: 'dist',
        transformToDefaultImport: false,
        camel2DashComponentName: false,
        customName: (name, file) => {
          // return `@xmly/rn-utils/dist/${name}`
          if (bigScreenFuncName.includes(name)) {
            return `@xmly/rn-utils/dist/bigScreen`
          }
          return `@xmly/rn-utils/dist/${name}`
        },
      },
      '@xmly/rn-utils',
    ],
    [
      'import',
      {
        libraryName: '@xmly/rn-components',
        libraryDirectory: 'dist',
        transformToDefaultImport: false,
        camel2DashComponentName: false,
        customName: (name, file) => {
          if (name === 'GestureWrapper') {
            return `@xmly/rn-components/dist/ReSlideUpPanel/${name}`
          }
          return `@xmly/rn-components/dist/${name}`
        },
      },
      '@xmly/rn-components',
    ],
   
	 
	'@xmly/babel-plugin-rn-svg', 
	'react-native-reanimated/plugin',
	 
	],
}

module.exports = config
