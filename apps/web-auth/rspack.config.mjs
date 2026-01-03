// web_rspack_config.mjs.template
// @ts-check
import { composePlugins, withNx, withReact } from '@nx/rspack';
import { ModuleFederationPlugin } from '@module-federation/enhanced/rspack';
import mfConfig from './modulefederation.config.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import rspack from '@rspack/core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default composePlugins(withNx(), withReact(), (baseConfig) => {
  const envVariables = {};

  // Only include specific variables, prefixed with NX_
  for (const key in process.env) {
    if (key.startsWith('NX_') || key === 'NODE_ENV') {
      envVariables[`process.env.`] = JSON.stringify(process.env[key]);
    }
  }

  return {
    ...baseConfig,
    output: {
      ...baseConfig.output,
      publicPath: 'auto', // Placeholder for envsubst
      chunkFilename: '[name].[contenthash].bundle.js',
      clean: true,
    },
    devServer: {
      ...baseConfig.devServer,
      historyApiFallback: true,
      port: 4202, // Placeholder for envsubst
      hot: true, // Keep HMR enabled
    },
    resolve: {
      alias: {
        src: path.resolve(__dirname, './src'),
      },
      extensions: ['.js', '.ts', '.tsx'],
    },
    module: {
      rules: [
        ...baseConfig.module.rules,
        {
          test: /\.(ts|tsx)$/,
          exclude: /node_modules/,
          use: [
            {
              loader: 'builtin:swc-loader',
              options: {
                sourceMap: true,
                jsc: {
                  parser: {
                    syntax: 'typescript',
                    tsx: true,
                  },
                  transform: {
                    react: {
                      runtime: 'automatic',
                      refresh: process.env.NODE_ENV === 'development',
                    },
                  },
                },
              },
            },
          ],
        },
        {
          test: /\.(png|jpe?g|gif|svg)$/i,
          type: 'asset/resource',
        },
        {
          test: /\.css$/,
          type: 'css',
          exclude: /node_modules/,
        },
      ],
    },
    plugins: [
      ...baseConfig.plugins,
      new ModuleFederationPlugin({ ...mfConfig }),
      new rspack.ProvidePlugin({
        process: 'process/browser',
      }),
      new rspack.DefinePlugin(envVariables), // Keep DefinePlugin
      // Removed HtmlRspackPlugin
    ],
  };
});