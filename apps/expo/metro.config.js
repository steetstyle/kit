const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

// Expo detects the pnpm workspace; NativeWind compiles the token CSS (variables + Tailwind directives).
const config = getDefaultConfig(__dirname);

// pnpm can install a package more than once when its peers resolve differently (here @kit/ui-native got its own copy of
// nativewind and react-native-css-interop). NativeWind keeps the compiled styles in module state, so a second copy
// renders every @kit/ui-native component unstyled on iOS and Android. These packages must be one instance: the app's.
const SINGLETONS = ["nativewind", "react-native-css-interop", "react", "react-native", "react-native-reanimated", "react-native-worklets", "react-native-safe-area-context"];
const singleton = (name) => SINGLETONS.find((s) => name === s || name.startsWith(`${s}/`));
const defaultResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const match = singleton(moduleName);
  const resolve = defaultResolve ?? context.resolveRequest;
  if (match) {
    // Resolve as if the import came from the app, so every package gets the app's copy.
    return resolve({ ...context, originModulePath: path.join(__dirname, "package.json") }, moduleName, platform);
  }
  return resolve(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: require.resolve("@kit/tokens/native/global.css") });
