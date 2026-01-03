const { dependencies } = require('../../package.json'); // Corrected path

module.exports = {
  name: 'web-design-system',
  exposes: {
    './App': './src/app/app',
  },
  filename: 'remoteEntry.js',
  shared: {
    react: { singleton: true, requiredVersion: dependencies['react'] },
    'react-dom': { singleton: true, requiredVersion: dependencies['react-dom'] },
    'react-router-dom': { singleton: true, requiredVersion: dependencies['react-router-dom'] },
  },
};
