module.exports = function (api) {
  api.cache(true);

  // Get NativeWind babel config (it returns { plugins: [...] })
  // NativeWind already includes react-native-worklets/plugin (which is the same as react-native-reanimated/plugin)
  const nativewindConfig = require('nativewind/babel')();

  return {
    presets: [
      ['module:@react-native/babel-preset', { useTransformReactJSX: true }],
    ],
    plugins: [
      // Spread the NativeWind plugins array (includes react-native-worklets/plugin at the end)
      ...nativewindConfig.plugins,
    ],
  };
};
