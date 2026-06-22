const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Treat .glb/.gltf as binary assets so require() returns an asset reference
// that expo-asset can resolve at runtime (same as images/fonts).
config.resolver.assetExts.push("glb", "gltf", "bin");

module.exports = config;
