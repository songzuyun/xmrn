/**
 * Metro configuration for React Native
 * https://github.com/facebook/react-native
 *
 * @format
 */

const {mergeConfig, getDefaultConfig} = require('@react-native/metro-config');
const xmlyMetroConfig = require('@xmly/react-native-xmly/metro.config');
const fs = require('fs')

if (!process.env.MB_DEBUG) {
  try {
    const prodConfig = fs.readFileSync('./babel.config.prod.js')
    fs.writeFileSync('./babel.config.js', prodConfig)
  } catch (err) {}
} else {
  try {
    const devConfig = fs.readFileSync('./babel.config.dev.js')
    fs.writeFileSync('./babel.config.js', devConfig)
  } catch (err) {}
}


/**
 * @type {import("metro-config").ConfigT}
 */
const config = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), xmlyMetroConfig, config);
