const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');
const sourceFonts = path.join(
  projectRoot,
  'node_modules',
  '@expo',
  'vector-icons',
  'build',
  'vendor',
  'react-native-vector-icons',
  'Fonts'
);
const destinationFonts = path.join(projectRoot, 'assets', 'fonts');
const fontFiles = ['Ionicons.ttf', 'MaterialCommunityIcons.ttf'];

fs.mkdirSync(destinationFonts, { recursive: true });

for (const fileName of fontFiles) {
  const source = path.join(sourceFonts, fileName);
  const destination = path.join(destinationFonts, fileName);

  if (!fs.existsSync(source)) {
    throw new Error(
      `Required vector icon font not found: ${source}. Check the installed @expo/vector-icons package.`
    );
  }

  fs.copyFileSync(source, destination);
  console.log(`[AlterX] Copied vector icon font: ${fileName}`);
}
