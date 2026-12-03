const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
  name: 'investimenti',
  filename: 'remoteEntry.js',
  exposes: {
    './Module': './src/app/features/investimenti/investimenti.module.ts',
  },
  shared: shareAll({
    singleton: true,
    strictVersion: false,
    requiredVersion: 'auto',
  }),
});
