import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

/**
 * 1) Inlines the single minified CSS bundle into dist/index.html (using function replacer
 *    to avoid `$` substitution bugs) and compacts JSON-LD for instant Mobile FCP/LCP.
 * 2) Injects a lean, deterministic precache manifest & version hash into dist/sw.js.
 */
function neonLeanProductionPlugin() {
  return {
    name: 'neon-lean-production-optimizer',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const indexPath = path.join(distDir, 'index.html');
      const swPath = path.join(distDir, 'sw.js');

      if (fs.existsSync(indexPath)) {
        let html = fs.readFileSync(indexPath, 'utf8');
        const linkRegex = /<link\s+rel="stylesheet"[^>]*href="(\.\/assets\/[^"]+\.css)"[^>]*>/g;
        let match;
        const removedCss = [];
        while ((match = linkRegex.exec(html)) !== null) {
          const relHref = match[1];
          const cssFile = path.join(distDir, relHref.slice(2));
          if (fs.existsSync(cssFile)) {
            const cssText = fs.readFileSync(cssFile, 'utf8');
            html = html.replace(match[0], () => `<style>${cssText}</style>`);
            removedCss.push(cssFile);
          }
        }
        html = html.replace(
          /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
          (full, jsonText) => {
            try {
              return `<script type="application/ld+json">${JSON.stringify(JSON.parse(jsonText))}</script>`;
            } catch {
              return full;
            }
          }
        );
        html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').trim();
        fs.writeFileSync(indexPath, html, 'utf8');
        for (const f of removedCss) {
          try {
            fs.unlinkSync(f);
          } catch {}
        }
      }

      if (!fs.existsSync(swPath)) return;

      // Exclude non-runtime crawler/install-only assets from SW precache
      const excludeNames = new Set([
        'sw.js',
        'robots.txt',
        'sitemap.xml',
        'og-image.png',
        'ard.json',
        'agent-card.json',
        'llms.txt',
        'llms-full.txt',
        'icon-512.png',
        'icon-maskable-512.png',
        'apple-touch-icon.png',
      ]);

      const files = [];
      function walk(dir, rel = '') {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          const relPath = rel ? `${rel}/${entry.name}` : entry.name;
          if (entry.isDirectory()) {
            if (entry.name === '.well-known') continue;
            walk(full, relPath);
          } else if (!excludeNames.has(entry.name) && !entry.name.endsWith('.map')) {
            files.push(`./${relPath}`);
          }
        }
      }
      walk(distDir);
      files.sort();

      const hash = crypto
        .createHash('sha256')
        .update(
          files
            .map((f) => {
              const p = path.join(distDir, f.slice(2));
              return `${f}:${fs.statSync(p).size}:${crypto
                .createHash('md5')
                .update(fs.readFileSync(p))
                .digest('hex')}`;
            })
            .join('|')
        )
        .digest('hex')
        .slice(0, 12);

      const precacheList = ['./', ...files];
      let swContent = fs.readFileSync(swPath, 'utf8');
      swContent = swContent
        .replace('__CACHE_VERSION__', `neon-lean-v-${hash}`)
        .replace('/*__PRECACHE_URLS__*/[]', JSON.stringify(precacheList));
      fs.writeFileSync(swPath, swContent, 'utf8');
    },
  };
}

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    cssMinify: true,
    minify: 'esbuild',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
  plugins: [neonLeanProductionPlugin()],
});
