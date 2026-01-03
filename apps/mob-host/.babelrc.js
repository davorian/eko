module.exports = function (api) {
  api.cache(true);

  if (
    process.env.NX_TASK_TARGET_TARGET === 'build' ||
    process.env.NX_TASK_TARGET_TARGET?.includes('storybook')
  ) {
    return {
      presets: [
        [
          '@nx/react/babel',
          {
            runtime: 'automatic',
          },
        ],
      ],
    };
  }

  // Get NativeWind babel config (it returns { plugins: [...] })
  // NativeWind already includes react-native-worklets/plugin (which is the same as react-native-reanimated/plugin)
  const nativewindConfig = require('nativewind/babel')();

  return {
    presets: [['module:@react-native/babel-preset', { useTransformReactJSX: true }]],
    plugins: [
      // Spread the NativeWind plugins array (includes react-native-worklets/plugin at the end)
      ...nativewindConfig.plugins,
    ],
  };
};
