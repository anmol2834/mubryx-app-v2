const { getDefaultConfig } = require('expo/metro-config');
const { withNativewind } = require('nativewind/metro');
const path = require('path');

const config = getDefaultConfig(__dirname);

const finalConfig = withNativewind(config, {
  input: path.resolve(__dirname, 'src/global.css'),
  inlineRem: 16,
});

// Keep Metro single-worker by default on low-RAM Windows hosts so SDK 58's
// prewarmTransformPool does not spawn 8+ V8 worker processes per server.
finalConfig.maxWorkers = Number(process.env.EXPO_METRO_MAX_WORKERS) || 1;

module.exports = finalConfig;
