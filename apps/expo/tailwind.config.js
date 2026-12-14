/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{ts,tsx}",
    "../../packages/ui-native/src/**/*.{ts,tsx}",
    "../../packages/examples/src/native/**/*.{ts,tsx}",
    "../../packages/a2ui/src/native/**/*.{ts,tsx}",
    "../../packages/a2ui/src/react/**/*.{ts,tsx}",
  ],
  presets: [require("nativewind/preset"), require("@kit/tokens/native/preset")],
};
