// build.js
const Handlebars = require('handlebars');
const fse = require('fs-extra');
const path = require('path');
const chokidar = require('chokidar');

const SRC = path.join(__dirname, 'src');
const TEMPLATES = path.join(SRC, 'templates');
const ASSETS = path.join(SRC, 'assets');
const DIST = path.join(__dirname, 'dist');

const pages = [
  { template: 'index.hbs', filename: 'index.html', context: { title: 'Ocean Depth Explorer - Home' } },
  { template: 'about.hbs', filename: 'about.html', context: { title: 'Depth Zones - Ocean Explorer' } },
  { template: 'contact.hbs', filename: 'contact.html', context: { title: 'Contact - Ocean Explorer' } }
];

function loadTemplate(name) {
  const p = path.join(TEMPLATES, name);
  return Handlebars.compile(fse.readFileSync(p, 'utf8'));
}

function build() {
  console.log('Building site…');
  fse.removeSync(DIST);
  fse.ensureDirSync(DIST);

  // copy assets
  if (fse.existsSync(ASSETS)) {
    fse.copySync(ASSETS, path.join(DIST, 'assets'));
  }

  // compile templates
  const base = loadTemplate('base.hbs');

  pages.forEach(p => {
    const pageTemplate = loadTemplate(p.template);
    const body = pageTemplate(p.context);
    const html = base({ ...p.context, body });
    fse.writeFileSync(path.join(DIST, p.filename), html, 'utf8');
    console.log(`Rendered ${p.template} -> ${p.filename}`);
  });

  console.log('Build complete.');
}

if (process.argv.includes('--watch')) {
  build();
  console.log('Watching for changes in templates and assets...');
  chokidar.watch([TEMPLATES, ASSETS], { ignoreInitial: true })
    .on('all', (ev, file) => {
      console.log(`${ev} ${file} — rebuilding...`);
      try { build(); } catch (e) { console.error(e); }
    });
} else {
  build();
}
