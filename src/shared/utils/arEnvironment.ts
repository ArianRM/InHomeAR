export function isExpoGoEnvironment() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const ConstantsModule = require("expo-constants");
    const Constants = ConstantsModule?.default ?? ConstantsModule;

    return (
      Constants?.appOwnership === "expo" ||
      Constants?.executionEnvironment === "storeClient"
    );
  } catch {
    return false;
  }
}

export function supportsNativeAr() {
  return !isExpoGoEnvironment();
}
