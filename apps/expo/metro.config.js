const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

// Expo detects the pnpm workspace; NativeWind compiles the token CSS (variables + Tailwind directives).
const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: require.resolve("@kit/tokens/native/global.css") });
