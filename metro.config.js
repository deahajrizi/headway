const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Exclut les dossiers inutiles du scan Metro pour accélérer le démarrage
config.resolver.blockList = [
  /node_modules\/.*\/node_modules\/react-native\/.*/,
  /\.git\/.*/,
  /\.expo\/.*/,
];

module.exports = config;
