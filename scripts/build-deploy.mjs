// Builds what Netlify publishes while the new site is being finished:
//   deploy/      the old site (legacy/), live as before
//   deploy/new/  the new site, hidden from search engines and not counted in the statistics
// To launch the new site, set the command in netlify.toml to "npm run build" and publish "dist".
import { execSync } from 'node:child_process';
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const folder = '/new';
const out = 'deploy';
const run = (command, cwd = '.') => execSync(command, { cwd, stdio: 'inherit' });

run('npm ci --no-audit --no-fund', 'legacy');
run('npm run build', 'legacy');
run('npm run build');

rmSync(out, { recursive: true, force: true });
cpSync('legacy/dist', out, { recursive: true });
cpSync('public/downloads', `${out}/downloads`, { recursive: true }); // the installer, shared by both sites
cpSync('dist', out + folder, { recursive: true });
rmSync(`${out}${folder}/downloads`, { recursive: true });

// The new site is written for the root of the domain, so its own addresses move into the folder.
// Pages it doesn't have yet (contact, legal, other products) keep pointing at the old site.
const own = /(["'`(])\/(?=(?:_astro|images|fonts|audio|voice-ready|de|bg|hr)[/"'`)]|favicon\.)/g;
for (const entry of readdirSync(out + folder, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(html|css|js)$/.test(entry.name)) continue;
  const file = join(entry.parentPath, entry.name);
  let text = readFileSync(file, 'utf8').replace(own, `$1${folder}/`);
  if (entry.name.endsWith('.html')) {
    text = text
      .replaceAll('href="/"', `href="${folder}/"`)
      .replaceAll('"https://lazarovco.com/', `"https://lazarovco.com${folder}/`)
      .replace(/<script[^>]*data-goatcounter="[^"]*"[^>]*><\/script>/, '')
      .replace('<head>', '<head><meta name="robots" content="noindex, nofollow">');
    if (!text.includes('noindex') || text.includes('data-goatcounter="')) throw new Error(`${file} could not be prepared for the preview`);
  }
  writeFileSync(file, text);
}
