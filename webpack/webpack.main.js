/* eslint-disable @typescript-eslint/no-var-requires */
const webpack = require("webpack");
const path = require("path");
const DotenvWebpack = require("dotenv-webpack");
const HTMLPlugin = require("html-webpack-plugin");
const CopyPlugin = require("copy-webpack-plugin");

function getHtmlPlugins(chunks) {
  return chunks.map(
    (chunk) =>
      new HTMLPlugin({
        title: "WalletX | A Gasless Smart Wallet",
        filename: `${chunk}.html`,
        chunks: [chunk],
      }),
  );
}

module.exports = {
  entry: {
    index: "./src/index.tsx",
  },

  module: {
    rules: [
      {
        test: /\.(js|jsx|ts|tsx)$/,
        use: [
          {
            loader: "ts-loader",
            options: {
              compilerOptions: { noEmit: false },
              transpileOnly: true,
            },
          },
        ],
        exclude: /node_modules/,
      },
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader", "postcss-loader"],
      },
      {
        test: /\.(png|jpg|jpeg|gif|svg)$/,
        use: [
          {
            loader: "file-loader",
            options: {
              name: "[name].[ext]",
              outputPath: "images/", // Output directory for images
            },
          },
        ],
      },
      {
        exclude: /node_modules/,
      },
      // {
      //   test: /\.m?js/,
      //   resolve: {
      //     fullySpecified: false,
      //   },
      // },
      // {
      //   test: /\.(js|mjs)$/,
      //   include: [/node_modules\/@biconomy/, /node_modules\/@reduxjs/],
      //   use: [
      //     {
      //       loader: "imports-loader",
      //       options: {
      //         type: "commonjs",
      //         imports: ["single process/browser process"],
      //       },
      //     },
      //   ],
      // },
    ],
  },
  plugins: [
    new DotenvWebpack({
      path: "./.env",
      systemvars: true,
    }),
    new webpack.ProvidePlugin({
      Buffer: ["buffer", "Buffer"],
      // process: "process/browser",
    }),
    new webpack.ProvidePlugin({
      process: "process",
    }),

    // Copy blink css for content-script
    new CopyPlugin({
      patterns: [
        {
          from: "./src/dapp-connection/css/blinks.css",
          to: "css/blinks.css",
        },
      ],
    }),

    new CopyPlugin({
      patterns: [
        {
          from: "./src/dapp-connection/inject-web3.js",
          to: "inject-web3.js",
        },
      ],
    }),

    new CopyPlugin({
      patterns: [
        {
          from: "public/icons",
          to: "../icons",
        },
      ],
    }),

    ...getHtmlPlugins(["index"]),
  ],
  resolve: {
    extensions: [".tsx", ".ts", ".js", ".jsx"],
    // extensions: [".tsx", ".ts", ".js", ".jsx", ".mjs"],
    fallback: {
      fs: false,
      tls: false,
      net: false,
      path: false,
      zlib: false,
      http: false,
      https: false,
      stream: require.resolve("stream-browserify"),
      assert: require.resolve("assert/"),
      crypto: false,
      // crypto: require.resolve("crypto-browserify"),
      "crypto-browserify": require.resolve("crypto-browserify"),
      // process: require.resolve("process/browser"),
      // buffer: require.resolve("buffer/"),
    },
  },
  output: {
    path: path.join(__dirname, "../dist/js"),
    filename: "[name].js",
  },
};
