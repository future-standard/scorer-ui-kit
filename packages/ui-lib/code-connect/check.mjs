// Usage: npm run figma:check, or npm run figma:check:print -- <template or component name>
// Runs every Code Connect template for the variants recorded in the snapshots, type-checks the
// snippets against the real library, and reports exports and icons nobody mapped.
import { existsSync, globSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { createRuntime, defaultsOf } from './runtime.mjs';

const { IconSVGs } = createRequire(import.meta.url)('@future-standard/icons');

const here = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(here, '..');
const repoRoot = path.resolve(packageRoot, '../..');
const readJson = (file) => JSON.parse(readFileSync(path.resolve(here, file), 'utf8'));

const FILES = { ui: '5pU39qhggEXCHM5uVl7Sr5', icons: 'KYA4GLKC3BHt5cOAPK2azD' };
const ICON_WRAPPER = '9:34';
const uiKit = readJson('ui-kit.snapshot.json');
const icons = readJson('icons.snapshot.json');
const unmapped = readJson('unmapped.json');

const errors = new Set();
const report = (where, message) => errors.add(`${where}: ${message}`);

const iconKey = (figmaName) => Object.values(icons).find(([name]) => name === figmaName)?.[1];
const placeholder = { name: 'Placeholder', key: iconKey('Placeholder') };

const components = new Map(Object.values(uiKit).map((component) => [component.key, component]));
for (const [id, [name, key]] of Object.entries(icons)) {
  const props =
    id === ICON_WRAPPER ? { Icon: { type: 'INSTANCE_SWAP', default: placeholder } } : {};
  components.set(key, { name, key, props, layouts: [{ variants: [''], layers: [] }] });
}

const resolveUrl = (url, where) => {
  const match = url?.match(/figma\.com\/design\/(\w+)\/.*node-id=(\d+)-(\d+)$/);
  if (!match) return report(where, `unreadable url ${url}`);
  const [, file, major, minor] = match;
  const id = `${major}:${minor}`;
  const key = file === FILES.icons ? icons[id]?.[1] : file === FILES.ui && uiKit[id]?.key;
  if (!key) report(where, `node ${id} is not in the snapshot`);
  return key;
};

const templates = new Map();
const addTemplate = (template, { url, source }) => {
  const where = path.basename(template.file);
  if (!existsSync(path.resolve(repoRoot, source ?? ''))) report(where, `no source ${source}`);
  const key = resolveUrl(url, where);
  if (!key) return;
  if (templates.has(key)) report(where, `${url} is mapped twice`);
  templates.set(key, template);
};

const stringLiterals = (text) => [...text.matchAll(/'([^'\n]+)'/g)].map((match) => match[1]);

for (const file of globSync('src/**/*.figma.ts', { cwd: packageRoot }).sort()) {
  const absolute = path.resolve(packageRoot, file);
  const text = readFileSync(absolute, 'utf8');
  const header = (name) => text.match(new RegExp(`^// ${name}=(.+)$`, 'm'))?.[1];
  addTemplate(
    { file: absolute, literals: new Set(stringLiterals(text)) },
    { url: header('url'), source: header('source') }
  );
}

const mappedIcons = new Set();
for (const file of globSync('src/**/*.figma.batch.json', { cwd: packageRoot })) {
  const absolute = path.resolve(packageRoot, file);
  const { templateFile, components: entries } = JSON.parse(readFileSync(absolute, 'utf8'));
  const template = path.resolve(path.dirname(absolute), templateFile);
  for (const entry of entries) {
    if (!IconSVGs[entry.icon]) report(path.basename(file), `"${entry.icon}" is not a code icon`);
    mappedIcons.add(entry.icon);
    addTemplate({ file: template, batch: entry, literals: new Set() }, entry);
  }
}

const AWKWARD_TEXT = `It's {50}% "<new>"`;
const alternatives = [
  { name: 'Button', key: uiKit['22:16590'].key },
  { name: 'Select', key: uiKit['56:6920'].key },
  { name: 'Arrows/Down', key: iconKey('Arrows/Down') },
  { name: 'Action/Refresh', key: iconKey('Action/Refresh') },
];

const casesFor = (component) => {
  const { values, swaps } = defaultsOf(component);
  const ofType = (type) =>
    Object.keys(component.props).filter((name) => component.props[name].type === type);
  const setAll = (names, value) => Object.fromEntries(names.map((name) => [name, value]));
  const booleans = ofType('BOOLEAN');
  const variants = component.layouts
    .flatMap((layout) => layout.variants)
    .map((name) =>
      Object.fromEntries(
        name
          .split(', ')
          .filter(Boolean)
          .map((p) => p.split('='))
      )
    );

  const cases = [{ values, swaps }];
  for (const variant of variants) {
    const base = { ...values, ...variant };
    cases.push({ values: base, swaps });
    cases.push({ values: { ...base, ...setAll(booleans, true) }, swaps });
    cases.push({ values: { ...base, ...setAll(booleans, false) }, swaps });
    for (const name of booleans) {
      cases.push({ values: { ...base, [name]: !base[name] }, swaps });
    }
    cases.push({ values: { ...base, ...setAll(ofType('TEXT'), AWKWARD_TEXT) }, swaps });
    for (const swap of ofType('INSTANCE_SWAP').length ? alternatives : []) {
      cases.push({ values: base, swaps: setAll(ofType('INSTANCE_SWAP'), swap), isForeign: true });
    }
  }
  return cases;
};

const snippets = new Map();
const found = new Map();
for (const includeHidden of [true, false]) {
  const runtime = createRuntime({ components, templates, includeHidden });
  for (const [key, template] of templates) {
    const component = components.get(key);
    const where = template.batch?.icon ?? path.basename(template.file, '.figma.ts');
    for (const { values, swaps, isForeign } of casesFor(component)) {
      // A foreign instance in a swap slot lacks the layers its default has, which is not drift.
      runtime.recordLookups(!isForeign);
      try {
        const handle = runtime.createHandle({ name: component.name, key, values, swaps });
        const { example } = handle.executeTemplate();
        const snippet = `${example.imports.join(';\n')};\n\n${example.code}`;
        if (!snippets.has(snippet)) snippets.set(snippet, { where, ...example });
      } catch (error) {
        report(where, error.message);
      }
    }
  }
  for (const [lookup, wasFound] of runtime.lookups) {
    found.set(lookup, found.get(lookup) || wasFound);
  }
}
for (const [lookup, wasFound] of found) if (!wasFound) report(lookup, 'never found');

const printIndex = process.argv.indexOf('--print');
if (printIndex !== -1) {
  const wanted = process.argv[printIndex + 1];
  for (const [snippet, { where, code }] of snippets) {
    if (!wanted || where === wanted || code.startsWith(`<${wanted}`)) {
      console.info(`// ${where}\n${snippet}\n`);
    }
  }
}

// Each snippet becomes its own module, so imports stay scoped to the snippet that declares them.
const virtual = new Map();
for (const { where, code, imports } of snippets.values()) {
  const body = code.startsWith('<')
    ? `export const Example = () => (\n${code}\n);`
    : `export const Example = () => {\n${code}\n};`;
  const file = path.resolve(packageRoot, `src/__snippet_${virtual.size}.tsx`);
  virtual.set(file, { where, code, text: `${imports.join(';\n')};\n${body}\n` });
}

const { config } = ts.readConfigFile(path.resolve(packageRoot, 'tsconfig.json'), ts.sys.readFile);
const { options } = ts.convertCompilerOptionsFromJson(config.compilerOptions, packageRoot);
const entry = path.resolve(packageRoot, 'src/index.tsx');
Object.assign(options, { noUnusedLocals: false, paths: { 'scorer-ui-kit': [entry] } });
const host = ts.createCompilerHost(options);
const { fileExists, readFile, getSourceFile } = host;
host.fileExists = (file) => virtual.has(file) || fileExists(file);
host.readFile = (file) => virtual.get(file)?.text ?? readFile(file);
host.getSourceFile = (file, ...rest) =>
  virtual.has(file)
    ? ts.createSourceFile(file, virtual.get(file).text, ts.ScriptTarget.ES2023, true)
    : getSourceFile(file, ...rest);

const svgTypes = globSync('src/**/*.d.ts', { cwd: packageRoot }).map((file) =>
  path.resolve(packageRoot, file)
);
const program = ts.createProgram([entry, ...svgTypes, ...virtual.keys()], options, host);
const checker = program.getTypeChecker();

const UNKNOWN_NAME = new Set([2304, 2552]);
for (const [file, { where, code }] of virtual) {
  const source = program.getSourceFile(file);
  const diagnostics = [
    ...program.getSyntacticDiagnostics(source),
    ...program.getSemanticDiagnostics(source),
  ];
  for (const { code: id, start, length, messageText } of diagnostics) {
    const at = source.text.slice(start, start + length);
    // Lower-case names such as `handleClick` stand for whatever the app supplies.
    if (UNKNOWN_NAME.has(id) && /^[a-z]/.test(at)) continue;
    const message = ts.flattenDiagnosticMessageText(messageText, ' ');
    report(where, `TS${id} ${message}\n    ${code.replace(/\n/g, '\n    ')}`);
  }
}

const usedNames = new Set(
  [...snippets.values()].flatMap(({ imports }) =>
    imports.flatMap((line) =>
      line
        .match(/\{(.+)\}/)[1]
        .split(',')
        .map((name) => name.trim())
    )
  )
);
const isComponent = (symbol) => {
  const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
  if (!(target.flags & ts.SymbolFlags.Value) || !/^[A-Z][A-Za-z]*[a-z]/.test(symbol.name))
    return false;
  return checker.getTypeOfSymbol(target).getCallSignatures().length > 0;
};
const exported = checker
  .getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(entry)))
  .filter(isComponent)
  .map((symbol) => symbol.name);

for (const name of exported) {
  if (!usedNames.has(name) && !(name in unmapped.components)) {
    report('coverage', `${name} has no template and no reason in unmapped.json`);
  }
}
for (const name of Object.keys(unmapped.components)) {
  if (!exported.includes(name)) report('unmapped.json', `${name} is no longer exported`);
  if (usedNames.has(name)) report('unmapped.json', `${name} is mapped now, remove its entry`);
}
for (const name of Object.keys(IconSVGs)) {
  if (mappedIcons.has(name) === name in unmapped.icons) {
    report('coverage', `icon ${name} must be mapped or listed in unmapped.json, not both`);
  }
}

if (errors.size) {
  console.error([...errors].join('\n'));
  console.error(`\n${errors.size} Code Connect problem(s)`);
  process.exit(1);
}
console.info(
  `Code Connect: ${templates.size} mappings, ${snippets.size} distinct snippets type-checked, ` +
    `${exported.filter((name) => usedNames.has(name)).length}/${exported.length} components covered`
);
