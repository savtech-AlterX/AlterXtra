const { expo } = require('./app.json');

module.exports = () => {
  const isNativeBuild = process.env.ALTERX_NATIVE_BUILD === '1';

  if (!isNativeBuild) {
    return expo;
  }

  // The GitHub Pages site lives under /AlterXtra, but that base URL must
  // not be applied to iOS asset output: it collides with the AlterXtra
  // executable inside AlterXtra.app during the native bundle phase.
  const { baseUrl, ...nativeExperiments } = expo.experiments || {};

  return {
    ...expo,
    experiments: nativeExperiments,
  };
};
