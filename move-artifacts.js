const path = require('path');
const fs = require('fs-extra');
const globby = require('globby');

const ARTIFACTS_ROOT = path.join(__dirname, 'parcel_sourcemap_node/artifacts');

let artifacts = globby.sync(path.join(ARTIFACTS_ROOT, '*/*.node'));
if (!artifacts.length) {
  throw new Error('No artifacts found!');
}

console.log('Moving artifacts...');

for (let artifact of artifacts) {
  let stat = fs.statSync(artifact);
  if (stat.isFile()) {
    let filename = path.basename(artifact);
    fs.moveSync(artifact, path.join(ARTIFACTS_ROOT, filename));
    console.log('Moved:', filename);
  }
}

// napi generates the same platform-switching loader in every build job, keep one copy of it.
let loaders = globby.sync(path.join(ARTIFACTS_ROOT, '*/index.js'));
if (!loaders.length) {
  throw new Error('No index.js loader found!');
}
fs.moveSync(loaders[0], path.join(ARTIFACTS_ROOT, 'index.js'), { overwrite: true });
console.log('Moved: index.js');

console.log('Cleaning up artifacts folder...');

let artifactsFolderContent = fs.readdirSync(ARTIFACTS_ROOT);
for (let entry of artifactsFolderContent) {
  let fullPath = path.join(ARTIFACTS_ROOT, entry);
  if (!fullPath.endsWith('.node') && entry !== 'index.js') {
    fs.removeSync(fullPath);
    console.log('Removed:', fullPath);
  }
}

console.log('=== ARTIFACTS ===');
artifactsFolderContent = fs.readdirSync(ARTIFACTS_ROOT);
for (let entry of artifactsFolderContent) {
  console.log('-', entry);
}
