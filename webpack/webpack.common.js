/* eslint-disable @typescript-eslint/no-var-requires */
const webpack = require("webpack");
const path = require("path");
const NodePolyfillPlugin = require("node-polyfill-webpack-plugin");

module.exports = [
  {
    name: "background",
    entry: path.resolve(__dirname, "../src/dapp-connection/background.js"),
    module: {
      rules: [
        {
          test: /\.(js)$/,
          exclude: /node_modules/,
          use: ["babel-loader"],
        },
      ],
    },
    resolve: {
      extensions: [".js"],
      modules: ["node_modules"],
    },
    output: {
      path: path.resolve(__dirname, "../dist/js"),
      filename: "background.js",
    },
    devServer: {
      contentBase: path.resolve(__dirname, "../dist/js"),
    },
    plugins: [
      new NodePolyfillPlugin(),
      // new webpack.ProvidePlugin({
      //   process: "process/browser",
      //   Buffer: ["buffer", "Buffer"],
      // }),
      // new webpack.IgnorePlugin(/^\.\/wordlists\/(?!english)/, /bip39\/src$/),
      new webpack.optimize.LimitChunkCountPlugin({
        maxChunks: 1,
      }),
    ],
    optimization: {
      minimize: false,
    },
  },
  {
    name: "eth-provider",
    entry: path.resolve(__dirname, "../src/dapp-connection/eth-provider.js"),
    module: {
      rules: [
        {
          test: /\.(js)$/,
          exclude: /node_modules/,
          use: ["babel-loader"],
          include: path.join(__dirname, "../src/dapp-connection/js"),
        },
      ],
    },
    resolve: {
      extensions: [".js"],
    },
    output: {
      path: path.resolve(__dirname, "../dist/js"),
      filename: "eth-provider.js",
    },
    devServer: {
      contentBase: path.resolve(__dirname, "../dist/js"),
    },
    plugins: [
      new NodePolyfillPlugin(),
      // new webpack.ProvidePlugin({
      //   process: "process/browser",
      //   Buffer: ["buffer", "Buffer"],
      // }),
      // new webpack.IgnorePlugin(/^\.\/wordlists\/(?!english)/, /bip39\/src$/),
      new webpack.optimize.LimitChunkCountPlugin({
        maxChunks: 1,
      }),
    ],
    optimization: {
      minimize: false,
    },
  },
];
