const common = require('./babel.config.common')
const config = {
  presets: [...common.presets],
  plugins: [
    ...common.plugins,
    [
      'babel-plugin-transform-strip-block',
      {
        requireDirective: true,
        identifiers: [
          {
            start: 'will_remove_in_prod_block:start',
            end: 'will_remove_in_prod_block:end',
          },
        ],
      },
    ],
  ],
}

module.exports = config
