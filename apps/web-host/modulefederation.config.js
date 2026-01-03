const { dependencies } = require('../../package.json'); // Corrected path

module.exports = {
  name: 'web-host',
  remotes: {    "web-design-system": "web-design-system@http://localhost:4201/remoteEntry.js",
    "web-auth": "web-auth@http://localhost:4202/remoteEntry.js"
  },
  shared: {
    react: { singleton: true, requiredVersion: dependencies['react'] },
    'react-dom': { singleton: true, requiredVersion: dependencies['react-dom'] },
    'react-router-dom': { singleton: true, requiredVersion: dependencies['react-router-dom'] },
  },
};
