import * as esbuild from 'esbuild';
import fs from 'fs';
const VERSION = fs.readFileSync('VERSION', 'utf8').trim();
const r = await esbuild.build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: ['safari15', 'chrome100'], legalComments: 'none', define: { __MP_SERVER__: JSON.stringify(process.env.NC_SERVER || '') }, banner: { js: '/* Nice City. Enthält three.js – MIT License, Copyright © 2010-2025 three.js authors */' } });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = fs.readFileSync('src/template.html', 'utf8').replace(/__VERSION__/g, VERSION).replace('/*__GAME__*/', () => js);
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html', html);
// App-Symbole und Manifest (für „Zum Home-Bildschirm“ auf dem iPad)
for (const f of ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png']) fs.copyFileSync('assets/' + f, 'dist/' + f);
fs.writeFileSync('dist/manifest.webmanifest', JSON.stringify({
  name: 'Nice City', short_name: 'Nice City', start_url: './', display: 'fullscreen', orientation: 'landscape', background_color: '#120c2c', theme_color: '#120c2c',
  icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }],
}, null, 1));
console.log('Multiplayer-Server:', process.env.NC_SERVER || '(gleiche Adresse wie das Spiel)');
console.log('dist/index.html', (html.length / 1024).toFixed(0) + ' KB', '· Version', VERSION);
