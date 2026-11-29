process.env.NODE_ENV = 'production'; // otherwise Babel 8 compiles JSX for React's development build (jsxDEV)

const config = require('./development.js');

config.target = 'web'
config.mode   = 'production';
config.optimization = { minimize: true };

module.exports = config;
