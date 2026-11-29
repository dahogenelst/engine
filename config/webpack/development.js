const path = require('path');
const webpack = require('webpack');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = {
  entry: {
    editor:      './app/javascript/src/locomotive/editor.es6',     // the section editor (page content)
    application: './app/javascript/src/locomotive/backoffice.js',  // the back-office
    account:     './app/javascript/src/locomotive/account.js'      // the account screens (Bootstrap 5, Stimulus)
  },
  output: {
    path: path.resolve(__dirname, '..', '..', 'app', 'assets'),
    filename: 'javascripts/locomotive/[name].js'
  },
  resolve: {
    alias: { 'locomotive-vendor': path.resolve(__dirname, '..', '..', 'vendor', 'javascript', 'locomotive') } // jQuery plugins not taken from npm
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx|es6)$/,
        exclude: /(node_modules|bower_components|vendor\/javascript)/,
        loader: 'babel-loader'
      },
      {
        test: /\.scss$/,
        use: [ // extracted to editor.css, linked by the page
          MiniCssExtractPlugin.loader,
          { loader: 'css-loader', options: { sourceMap: false } }, // no editor.css.map next to the asset
          'postcss-loader',
          { loader: 'sass-loader', options: { sassOptions: { quietDeps: true } } } // deprecations in node_modules are not ours to fix
        ]
      }
    ]
  },
  plugins: [
    new webpack.IgnorePlugin({ resourceRegExp: /^\.\/locale$/, contextRegExp: /moment$/ }), // no moment locales, as before
    new MiniCssExtractPlugin({ filename: 'stylesheets/locomotive/editor.css' })
  ]
};
