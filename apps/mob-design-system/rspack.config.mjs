// @ts-check
import { createRequire } from 'node:module'
import { composePlugins } from '@nx/rspack'
import { withZephyr } from 'zephyr-repack-plugin'
import path from 'node:path'
import * as Repack from '@callstack/repack'
import rspack from '@rspack/core'
import { fileURLToPath } from 'node:url'
import {getSharedDependencies} from './getSharedDependencies.js'

// import pkg from './package.json' with {type: "json"} // Removed as per general best practice

// @ts-ignore
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {(env: import('@callstack/repack').EnvOptions) => import('@rspack/core').Configuration} */
export default (env) => {
  const {
    mode = 'development',
    context = __dirname,
    entry = './index.js',
    platform = process.env.PLATFORM,
    minimize = mode === 'production',
    devServer = undefined,
    bundleFilename = undefined,
    sourceMapFilename = undefined,
    assetsPath = undefined,
  } = env

  if (!platform) {
    throw new Error('Missing platform')
  }

  process.env.BABEL_ENV = mode

  const isHost = process.env.app_type == "host";
  const remoteUrl = isHost ? '' : `http://localhost:${process.env.remote_port}/`;
  const defaultRemotes = isHost ? {
      mfeFood: `mfeFood@http://localhost:8082//mf-manifest.json`,
      auth: `auth@http://localhost:8083//mf-manifest.json`,
      deepLinkDynNav: `deepLinkDynNav@https://t-ios-latest-lyndon-fasanya-deep-link-dyn-nav-module--bba357-ze.zephyrcloud.app/deepLinkDynNav.container.js.bundle`,
    } : {}
  const config = {
    mode,
    devtool: false,
    context,
    entry,
    resolve: {
      ...Repack.getResolveOptions(platform),
    },
    externalsType: 'module',
    output: {
      clean: true,
      hashFunction: 'xxhash64',
      path: path.join(__dirname, 'build', process.env.app_type, platform),
      filename: 'index.bundle',
      chunkFilename: '[name].chunk.bundle',
      publicPath: Repack.getPublicPath({ platform, devServer }),
      uniqueName: process.env.app_name,
    },
    optimization: {
      minimize,
      chunkIds: 'named',
    },
    module: {
      rules: [
        Repack.REACT_NATIVE_LOADING_RULES,
        Repack.NODE_MODULES_LOADING_RULES,
        Repack.FLOW_TYPED_MODULES_LOADING_RULES,
        {
          test: /\.[jt]sx?$/,
          type: 'javascript/auto',
          exclude: /node_modules\/(?!@react-native-masked-view)/,
          use: {
            loader: 'builtin:swc-loader',
            options: {
              env: {
                targets: { 'react-native': '0.77' },
              },
              jsc: {
                assumptions: {
                  setPublicClassFields: true,
                  privateFieldsAsProperties: true,
                },
                externalHelpers: true,
                transform: {
                  react: {
                    runtime: 'automatic',
                  },
                },
              },
            },
          },
        },
        {
          test: Repack.getAssetExtensionsRegExp(Repack.ASSET_EXTENSIONS),
          use: {
            loader: '@callstack/repack/assets-loader',
            options: {
              platform,
              devServerEnabled: Boolean(devServer),
              inline: true,
            },
          },
        },
      ],
    },
    plugins: [
      new Repack.RepackPlugin({
        context,
        mode,
        platform,
        devServer,
        output: {
          bundleFilename,
          sourceMapFilename,
          assetsPath,
        },
      }),
      new Repack.plugins.ModuleFederationPluginV2({
        name: process.env.app_name,
        filename: `${process.env.app_name}.container.js.bundle`,
        exposes: {
          '.': './App',
        },
        remotes: isHost ? defaultRemotes : {},
        remoteType: isHost ? undefined : 'script',
        get getRemoteEntry() {
            if (!isHost) {
              return `fetch("/mf-manifest.json").then(res => res.json()).then(manifest => manifest.url)`;
            }
          return;
        },
        dts: false,
        shared: getSharedDependencies({eager:true}, require('./package.json')),
      }),
      new rspack.IgnorePlugin({
        resourceRegExp: /^@react-native-masked-view/,
      }),
    ],
  }
    return withZephyr()(config);
}