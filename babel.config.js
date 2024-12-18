const common = require('./babel.config.common')
const config = {
  presets: [...common.presets],
  plugins: [...common.plugins],
}

module.exports = config
