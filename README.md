# Yevhenii — Personal Page & Portfolio

Static GitHub Pages site with zero frameworks, EN/UA switching, Google Analytics 4, and automatic Markdown blog indexing.

## 1. Setup
1. Drop your portrait photo at `assets/portrait.jpg`.
2. Open `js/core.js` and replace `G-XXXXXXXXXX` with your Google Analytics 4 Measurement ID and update your email.
3. Push to GitHub and enable **Settings → Pages → Deploy from branch (main / root)**.

## 2. Publishing a New Post (with Images)
1. Create a folder: `posts/my-new-post/`
2. Add `en.md` (and optionally `uk.md`) with frontmatter:
   ```markdown
   ---
   title: "My Post Title"
   date: "2026-12-18"
   category: "SECURITY"
   readTime: "5 min"
   summary: "One-line summary for search."
   ---

   Paragraph text here.

   ![Optional figure caption](photo.jpg)
   ```
3. Drop any images (like `photo.jpg`) into the same `posts/my-new-post/` folder.
4. Push to `main`. The GitHub Action automatically rebuilds `posts/index.json`.

## 3. Local Preview
Because `fetch()` reads local JSON/Markdown files, run any tiny local server:
```bash
python3 -m http.server 8000
# then open http://localhost:8000
```
