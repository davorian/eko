// @ts-check
import { createRequire } from 'node:module'
import { composePlugins } from '@nx/rspack'
import { withZephyr } from 'zephyr-rspack-plugin'
import path from 'node:path'
import * as Repack from '@callstack/repack'
import rspack from '@rspack/core'
import { fileURLToPath } from 'node:url'
import {getSharedDependencies} from './getSharedDependencies.js'
import { NativeWindPlugin } from '@callstack/repack-plugin-nativewind'
import { ReanimatedPlugin } from '@callstack/repack-plugin-reanimated'

// import pkg from './package.json' with {type: "json"} // Removed as per general best practice

// @ts-ignore
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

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

  // Set defaults for environment variables if not provided
  const appType = process.env.app_type || 'host';
  const appName = process.env.app_name || 'mobHost';
  const isHost = appType === "host";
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
      ...Repack.getResolveOptions(),
    },
    externalsType: 'module',
    output: {
      clean: true,
      hashFunction: 'xxhash64',
      path: path.join(__dirname, 'build', appType, platform),
      filename: 'index.bundle',
      chunkFilename: '[name].chunk.bundle',
      publicPath: Repack.getPublicPath({ platform, devServer }),
      uniqueName: appName,
    },
    optimization: {
      minimize,
      chunkIds: 'named',
    },
    module: {
      rules: [
        ...Repack.getAssetTransformRules(),
        // Get default JS transform rules and modify them
        ...Repack.getJsTransformRules().map(rule => {
          // Exclude React Native files from default SWC transformation
          if (rule.test && rule.test.toString().includes('jsx')) {
            return {
              ...rule,
              exclude: [
                ...(Array.isArray(rule.exclude) ? rule.exclude : rule.exclude ? [rule.exclude] : []),
                /node_modules\/react-native\//,
                /node_modules\/@react-native\//,
              ],
            };
          }
          return rule;
        }),
        // Custom rule for React Native core files with Flow syntax - use Babel
        {
          test: /\.(js|jsx)$/,
          include: [
            /node_modules\/react-native\//,
            /node_modules\/@react-native\//,
          ],
          use: {
            loader: 'babel-loader',
            options: {
              cacheDirectory: true,
              // Use .babelrc.js config which includes NativeWind babel fixes
              babelrc: true,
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
        name: appName,
        filename: `${appName}.container.js.bundle`,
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
      new NativeWindPlugin({
        postcssConfig: path.resolve(__dirname, 'postcss.config.js'),
      }),
      new ReanimatedPlugin(),
      new rspack.IgnorePlugin({
        resourceRegExp: /^@react-native-masked-view/,
      }),
    ],
  }
    // Disabled Zephyr for local development
    // return withZephyr()(config);
    return config;
}