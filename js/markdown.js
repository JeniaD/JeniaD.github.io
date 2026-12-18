(function () {
  'use strict';

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Parses YAML-like frontmatter delimited by --- at the top of a .md file.
   */
  function parseFrontmatter(raw) {
    const text = raw.replace(/\r\n/g, '\n');
    const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!match) {
      return { meta: {}, body: text };
    }

    const meta = {};
    match[1].split('\n').forEach(function (line) {
      const idx = line.indexOf(':');
      if (idx === -1) return;
      const key = line.slice(0, idx).trim();
      let val = line.slice(idx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      meta[key] = val;
    });

    return { meta: meta, body: match[2].trim() };
  }

  /**
   * Resolves relative asset paths (e.g. "diagram.png") inside posts/<slug>/
   */
  function resolveAssetUrl(src, baseDir) {
    if (/^(https?:\/\/|\/|data:)/i.test(src)) return src;
    const clean = src.replace(/^\.\//, '');
    return baseDir ? baseDir.replace(/\/$/, '') + '/' + clean : clean;
  }

  /**
   * Parses inline Markdown: code, links, bold, italic.
   */
  function parseInline(text) {
    let out = escapeHtml(text);

    // Inline code
    out = out.replace(/`([^`]+)`/g, '<code>$1</code>');

    // Links [label](url)
    out = out.replace(/\[([^\]]+)\]\(([^\)]+)\)/g, function (_, label, url) {
      const safeUrl = url.replace(/"/g, '&quot;');
      const isExt = /^https?:\/\//i.test(safeUrl);
      const attrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
      return '<a href="' + safeUrl + '"' + attrs + '>' + label + '</a>';
    });

    // Bold **text**
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

    // Italic *text*
    out = out.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');

    return out;
  }

  /**
   * Converts Markdown body to clean, archival HTML.
   */
  function renderMarkdown(mdBody, baseDir) {
    const lines = mdBody.replace(/\r\n/g, '\n').split('\n');
    const html = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Skip blank lines
      if (!line.trim()) {
        i++;
        continue;
      }

      // Fenced code blocks
      if (line.trim().startsWith('```')) {
        const lang = line.trim().slice(3).trim();
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // skip closing fence
        const cls = lang ? ' class="lang-' + escapeHtml(lang) + '"' : '';
        html.push('<pre><code' + cls + '>' + escapeHtml(codeLines.join('\n')) + '</code></pre>');
        continue;
      }

      // Standalone image figure: ![Caption](image.png)
      const imgMatch = line.trim().match(/^!\[([^\]]*)\]\(([^\)]+)\)$/);
      if (imgMatch) {
        const alt = escapeHtml(imgMatch[1]);
        const src = escapeHtml(resolveAssetUrl(imgMatch[2].trim(), baseDir));
        const cap = alt ? '<figcaption>' + alt + '</figcaption>' : '';
        html.push('<figure class="md-figure"><img src="' + src + '" alt="' + alt + '" loading="lazy">' + cap + '</figure>');
        i++;
        continue;
      }

      // Horizontal rule
      if (/^---+$/.test(line.trim())) {
        html.push('<hr>');
        i++;
        continue;
      }

      // Headings
      const hMatch = line.match(/^(#{1,3})\s+(.+)$/);
      if (hMatch) {
        const level = Math.min(3, Math.max(2, hMatch[1].length));
        html.push('<h' + level + '>' + parseInline(hMatch[2].trim()) + '</h' + level + '>');
        i++;
        continue;
      }

      // Blockquote
      if (line.trim().startsWith('>')) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        html.push('<blockquote><p>' + parseInline(quoteLines.join(' ')) + '</p></blockquote>');
        continue;
      }

      // Unordered list
      if (/^[-*]\s+/.test(line.trim())) {
        const items = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          items.push('<li>' + parseInline(lines[i].trim().replace(/^[-*]\s+/, '')) + '</li>');
          i++;
        }
        html.push('<ul>' + items.join('') + '</ul>');
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(line.trim())) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push('<li>' + parseInline(lines[i].trim().replace(/^\d+\.\s+/, '')) + '</li>');
          i++;
        }
        html.push('<ol>' + items.join('') + '</ol>');
        continue;
      }

      // Paragraph (accumulate until blank line or block starter)
      const para = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith('```') &&
        !lines[i].trim().startsWith('>') &&
        !/^(#{1,3})\s+/.test(lines[i]) &&
        !/^[-*]\s+/.test(lines[i].trim()) &&
        !/^\d+\.\s+/.test(lines[i].trim()) &&
        !/^!\[/.test(lines[i].trim()) &&
        !/^---+$/.test(lines[i].trim())
      ) {
        para.push(lines[i].trim());
        i++;
      }
      html.push('<p>' + parseInline(para.join(' ')) + '</p>');
    }

    return html.join('\n');
  }

  window.SiteMarkdown = {
    parseFrontmatter: parseFrontmatter,
    renderMarkdown: renderMarkdown
  };
})();
