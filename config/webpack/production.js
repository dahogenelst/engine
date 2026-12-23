process.env.NODE_ENV = 'production'; // otherwise Babel 8 compiles JSX for React's development build (jsxDEV)

const config = require('./development.js');
const MinimizerPlugin = require('minimizer-webpack-plugin');

config.target = 'web'
config.mode   = 'production';
config.optimization = {
  minimize:   true,
  // terser, not webpack's own minifier (5.114): that one drops an expression in tiptap's table code (a syntax error)
  minimizer:  [new MinimizerPlugin({ minify: MinimizerPlugin.terserMinify, minimizerOptions: { compress: { passes: 2 } } })]
};

module.exports = config;
