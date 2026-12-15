// Build the static delivery files from the original PNGs. No server-side resizing.
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');

const assets = path.join(__dirname, '..', 'assets');
const dest = path.join(assets, 'web');
const png = name => sharp(path.join(assets, name + '.png'));

async function webp(input, name, width, quality) {
  await input.resize({width, withoutEnlargement: true})
    .webp({quality, smartSubsample: true, effort: 5})
    .toFile(path.join(dest, name + '.webp'));
}

async function build() {
  for (const folder of ['icons', 'doodles']) {
    await fs.mkdir(path.join(dest, folder), {recursive: true});
  }
  // Match the three original 305%-high CSS background crops, omitting gutters.
  const covers = png('expeditions');
  const {width, height} = await covers.metadata();
  const scenes = [['w', .0055, 'ancient-forest'], ['r', .4985, 'kamura'], ['a', .9905, 'windward-plains']];
  for (const [game, band, name] of scenes) {
    const h = Math.round(height / 3.05);
    const top = Math.round((height - h) * band);
    for (const small of [false, true]) {
      const suffix = small ? '-sm' : '';
      const cover = covers.clone().extract({left: 0, top, width, height: h});
      await webp(cover, 'cover-' + game + suffix, small ? 1104 : width, 89);
      const size = small ? 1080 : 2172;
      await png(name).resize(size).avif({quality: 70, effort: 5}).toFile(path.join(dest, name + suffix + '.avif'));
      await webp(png(name), name + suffix, size, 89);
    }
  }
  for (const [name, quality] of [['journal', 88], ['atlas-paper', 86]]) {
    await webp(png(name), name, 1536, quality);
    await webp(png(name), name + '-sm', 960, quality);
  }
  await webp(png('lettering'), 'lettering', 1080, 90);
  for (const file of (await fs.readdir(path.join(assets, 'doodles'))).sort()) {
    if (!file.endsWith('.png')) continue;
    const name = 'doodles/' + file.slice(0, -4);
    const sheet = file.startsWith('collection-') || file.endsWith('-moves.png');
    await webp(png(name), name, sheet ? 1800 : 704, 92);
  }
  for (const {id, ico} of require('./facts.json')) {
    if (ico !== id + '.png') throw Error('Unexpected icon ' + ico);
    const name = 'icons/' + id;
    await webp(png(name), name, 352, 90);
  }
  console.log('Built responsive artwork and icons in assets/web');
}
build().catch(e => { console.error(e); process.exitCode = 1; });
