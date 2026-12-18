import fs from 'fs';
import path from 'path';

const POSTS_DIR = path.join(process.cwd(), 'posts');
const OUT_FILE = path.join(POSTS_DIR, 'index.json');

function parseFrontmatter(raw) {
  const text = raw.replace(/\r\n/g, '\n');
  const match = text.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  const meta = {};
  for (const line of match[1].split('\n')) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    meta[key] = val;
  }
  return meta;
}

const entries = fs.readdirSync(POSTS_DIR, { withFileTypes: true });
const posts = [];

for (const entry of entries) {
  if (!entry.isDirectory()) continue;
  const slug = entry.name;
  const enPath = path.join(POSTS_DIR, slug, 'en.md');
  const ukPath = path.join(POSTS_DIR, slug, 'uk.md');

  if (!fs.existsSync(enPath)) continue;

  const enMeta = parseFrontmatter(fs.readFileSync(enPath, 'utf8'));
  const ukMeta = fs.existsSync(ukPath) ? parseFrontmatter(fs.readFileSync(ukPath, 'utf8')) : null;

  posts.push({
    slug,
    date: enMeta.date || '1970-01-01',
    category: (enMeta.category || 'NOTES').toUpperCase(),
    en: {
      title: enMeta.title || slug,
      readTime: enMeta.readTime || '',
      summary: enMeta.summary || ''
    },
    uk: ukMeta ? {
      title: ukMeta.title || enMeta.title || slug,
      readTime: ukMeta.readTime || enMeta.readTime || '',
      summary: ukMeta.summary || ''
    } : null
  });
}

posts.sort((a, b) => b.date.localeCompare(a.date));
fs.writeFileSync(OUT_FILE, JSON.stringify(posts, null, 2) + '\n', 'utf8');
console.log('Indexed ' + posts.length + ' posts into posts/index.json');
