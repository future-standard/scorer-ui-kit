// Usage: npm run figma:snapshot -- <result.json> [<result.json> ...]
// Merges saved results of snapshot.plugin.js and icons.plugin.js into the committed snapshots.
import { readFileSync, writeFileSync } from 'node:fs';

const target = (name) => new URL(`./${name}.snapshot.json`, import.meta.url);

const read = (url) => {
  try {
    return JSON.parse(readFileSync(url, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw error;
  }
};

const write = (name, components) => {
  const sorted = Object.entries(components).sort(([a], [b]) =>
    a.localeCompare(b, 'en', { numeric: true })
  );
  writeFileSync(target(name), `${JSON.stringify(Object.fromEntries(sorted), null, 2)}\n`);
  console.info(`${name}.snapshot.json: ${sorted.length} components`);
};

const files = process.argv.slice(2);
if (!files.length) {
  console.error('Pass at least one saved use_figma result.');
  process.exit(1);
}

for (const file of files) {
  const result = JSON.parse(readFileSync(file, 'utf8'));
  if (!result.components) {
    write('icons', result);
    continue;
  }
  const merged = read(target('ui-kit'));
  for (const [id, component] of Object.entries(result.components)) {
    if (!component) {
      console.warn(`${id} no longer exists in Figma, removed from the snapshot`);
      delete merged[id];
      continue;
    }
    const layouts = component.layouts.map(({ variants, layers }) => ({
      variants,
      layers: layers.map((index) => result.layers[index]),
    }));
    merged[id] = { ...component, layouts };
  }
  write('ui-kit', merged);
}
