/**
 * ViroReact 2.55.x downgrades AGP to 4.1.1 in android/build.gradle.
 * That version is incompatible with React Native 0.81+ / Expo SDK 54 (requires AGP 8+).
 * This plugin runs AFTER @reactvision/react-viro and restores the correct AGP version.
 */
const { withProjectBuildGradle } = require("@expo/config-plugins");

const VIRO_AGP = "classpath('com.android.tools.build:gradle:4.1.1')";
const EXPO_AGP = 'classpath("com.android.tools.build:gradle:8.5.0")';

module.exports = (config) =>
  withProjectBuildGradle(config, (cfg) => {
    if (cfg.modResults.contents.includes(VIRO_AGP)) {
      cfg.modResults.contents = cfg.modResults.contents.replace(VIRO_AGP, EXPO_AGP);
      console.log("[fixViroAgp] Restored AGP from 4.1.1 → 8.5.0");
    }
    return cfg;
  });
