import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';

const ROOT = process.cwd();
const PORT = Number(process.env.PORT || 4321);

function sectionHtml(theme) {
  const bg = theme === 'dark' ? '#0d1117' : '#ffffff';
  const fg = theme === 'dark' ? '#e6edf3' : '#1f2328';
  const border = theme === 'dark' ? '#30363d' : '#d0d7de';
  const card = (name, w = '100%') =>
    `<img src="/profile/cards/${name}-${theme}.svg" style="width:${w};height:auto;display:inline-block;vertical-align:top;" alt="${name}" />`;

  return `
  <section style="background:${bg};color:${fg};border:1px solid ${border};border-radius:12px;padding:24px;width:896px;box-sizing:border-box;">
    <h2 style="margin:0 0 16px;font:600 14px/1.4 ui-monospace,monospace;text-transform:uppercase;opacity:.75;">${theme} mode (GitHub README width: 896px)</h2>
    <div style="display:flex;flex-direction:column;gap:12px;">
      ${card('header')}
      ${card('about')}
      ${card('stack')}
      <div style="display:flex;justify-content:space-between;gap:12px;">${card('stats', '49%')}${card('languages', '49%')}</div>
      ${card('streak')}
      ${card('projects-heading')}
      <div style="display:flex;justify-content:space-between;gap:12px;">${card('project-0', '49%')}${card('project-1', '49%')}</div>
      <div style="display:flex;justify-content:space-between;gap:12px;">${card('project-2', '49%')}${card('project-3', '49%')}</div>
      <div style="display:flex;justify-content:space-between;gap:10px;">${card('link-0', '24%')}${card('link-1', '24%')}${card('link-2', '24%')}${card('link-3', '24%')}</div>
      ${card('footer')}
    </div>
  </section>`;
}

const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Jeet Chaudhary - Profile Cards Preview</title>
</head>
<body style="margin:0;padding:32px;background:#161b22;display:flex;flex-direction:column;align-items:center;gap:32px;font-family:system-ui,sans-serif;">
  ${sectionHtml('dark')}
  ${sectionHtml('light')}
</body>
</html>`;

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/' || urlPath === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }
  if (urlPath.startsWith('/profile/cards/') && urlPath.endsWith('.svg')) {
    const file = path.join(ROOT, urlPath.slice(1));
    try {
      const svg = await fs.readFile(file);
      res.writeHead(200, { 'Content-Type': 'image/svg+xml; charset=utf-8' });
      res.end(svg);
      return;
    } catch {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
  }
  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Preview running at http://127.0.0.1:${PORT}`);
});
