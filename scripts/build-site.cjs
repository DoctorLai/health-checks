const { copyFileSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const { adsense } = require('../docs/site.json');

const docs = path.join(__dirname, '..', 'docs');
const directory = path.join(__dirname, '..', 'dist', 'site');

function adsenseTag({ enabled, client }) {
  if (typeof enabled !== 'boolean') {
    throw new TypeError('docs/site.json: adsense.enabled must be true or false.');
  }
  if (!enabled) {
    return '';
  }
  if (!/^ca-pub-\d{16}$/.test(client)) {
    throw new TypeError('docs/site.json: adsense.client must be ca-pub- followed by 16 digits.');
  }
  return `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}" crossorigin="anonymous"></script>`;
}

const page = readFileSync(path.join(docs, 'index.html'), 'utf8');
mkdirSync(directory, { recursive: true });
writeFileSync(
  path.join(directory, 'index.html'),
  page.replace('<!-- ADSENSE -->', adsenseTag(adsense)),
);
copyFileSync(path.join(docs, 'sitemap.xml'), path.join(directory, 'sitemap.xml'));
console.log(`Created tutorial site: ${directory}`);

module.exports = { adsenseTag };
