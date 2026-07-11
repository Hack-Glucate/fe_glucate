const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Scandit packages ship ESM-only (via "exports" field).
// Enable Metro's package-exports resolver so it can find them.
config.resolver.unstable_enablePackageExports = true;

// Ensure .js ESM files are treated as source
if (!config.resolver.sourceExts.includes('mjs')) {
    config.resolver.sourceExts.push('mjs');
}

module.exports = config;
