const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');
const vectorIconsRoot = path.join(
  projectRoot,
  'node_modules',
  '@expo',
  'vector-icons',
  'build',
  'vendor',
  'react-native-vector-icons'
);
const sourceFonts = path.join(vectorIconsRoot, 'Fonts');
const sourceGlyphmaps = path.join(vectorIconsRoot, 'glyphmaps');
const destinationFonts = path.join(projectRoot, 'assets', 'fonts');
const destinationGlyphmaps = path.join(projectRoot, 'src', 'generated', 'icon-glyphmaps');
const fontFiles = ['Ionicons.ttf', 'MaterialCommunityIcons.ttf'];
const glyphmapFiles = ['Ionicons.json', 'MaterialCommunityIcons.json'];

fs.mkdirSync(destinationFonts, { recursive: true });
fs.mkdirSync(destinationGlyphmaps, { recursive: true });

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

for (const fileName of glyphmapFiles) {
  const source = path.join(sourceGlyphmaps, fileName);
  const destination = path.join(destinationGlyphmaps, fileName);

  if (!fs.existsSync(source)) {
    throw new Error(
      `Required vector icon glyph map not found: ${source}. Check the installed @expo/vector-icons package.`
    );
  }

  fs.copyFileSync(source, destination);
  console.log(`[AlterX] Copied vector icon glyph map: ${fileName}`);
}
