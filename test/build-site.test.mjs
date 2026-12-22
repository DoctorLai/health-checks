import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const { validateConfig } = require('../health-check.js');
const { adsenseTag } = require('../scripts/build-site.cjs');
const { adsense } = require('../docs/site.json');

const read = (file) => readFileSync(new URL(`../dist/site/${file}`, import.meta.url), 'utf8');

describe('tutorial site', () => {
  it('adds the AdSense tag only when it is enabled with a valid client ID', () => {
    const client = 'ca-pub-1234567890123456';
    expect(adsenseTag({ enabled: true, client })).toContain(`adsbygoogle.js?client=${client}"`);
    expect(adsenseTag({ enabled: false, client })).toBe('');
    expect(() => adsenseTag({ enabled: 'false', client })).toThrow('adsense.enabled');
    expect(() => adsenseTag({ enabled: true, client: 'pub-123' })).toThrow('adsense.client');
  });

  it('publishes the page with the configured ads and a sitemap of its canonical URL', () => {
    const page = read('index.html');
    const [, canonical] = page.match(/<link rel="canonical" href="([^"]+)"/);
    expect(page.includes('adsbygoogle.js')).toBe(adsense.enabled);
    expect(read('sitemap.xml')).toContain(`<loc>${canonical}</loc>`);
  });

  it('shows configuration examples that pass validation', () => {
    const [config, ...examples] = [
      ...read('index.html').matchAll(/<code>([{"][^<]*)<\/code>/g),
    ].map(([, json]) => JSON.parse(json.startsWith('{') ? json : `{${json}}`));
    expect(validateConfig(config)).toBe(config);
    for (const example of examples) {
      const changes = example.email ? example : { urls: [{ ...config.urls[0], ...example }] };
      expect(() => validateConfig({ ...config, ...changes })).not.toThrow();
    }
  });
});
