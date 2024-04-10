/* eslint-disable @typescript-eslint/no-var-requires */
const { merge } = require("webpack-merge");
const MergeJsonWebpackPlugin = require("merge-jsons-webpack-plugin");
const main = require("./webpack.main.js");
const common = require("./webpack.common.js");

const webpackObject = merge(main, {
  plugins: [
    new MergeJsonWebpackPlugin({
      files: [
        "./src/manifest/manifest.prod.json",
        "./src/manifest/manifest.json",
      ],
      output: {
        fileName: "../manifest.json",
      },
    }),
  ],
});

module.exports = [webpackObject, ...common];
