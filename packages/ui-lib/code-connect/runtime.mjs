// An offline stand-in for Figma's template runtime, driven by the committed snapshots. It is
// stricter than Figma on purpose: a wrong property name, a missing enum value or an undefined
// interpolation throws here, where Figma would print a broken snippet.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const parseVariant = (name) =>
  Object.fromEntries(
    name
      .split(', ')
      .filter(Boolean)
      .map((pair) => pair.split(/=(.*)/s).slice(0, 2))
  );

export const defaultsOf = (component) => {
  const values = {};
  const swaps = {};
  for (const [name, property] of Object.entries(component.props ?? {})) {
    if (property.type === 'INSTANCE_SWAP') swaps[name] = property.default;
    else values[name] = property.default;
  }
  return { values, swaps };
};

export const createRuntime = ({ components, templates, includeHidden }) => {
  const modules = new Map();
  const lookups = new Map();
  const stack = [];
  let isRecording = true;

  const recordLookup = (owner, name, found) => {
    if (!isRecording) return;
    const file = path.basename(stack.at(-1).template.file);
    const key = `${file}: layer "${name}" in "${owner}"`;
    lookups.set(key, lookups.get(key) || found);
  };

  const render = (value, imports) => {
    if (value === undefined || value === null) throw new Error('interpolated undefined');
    if (Array.isArray(value)) return value.map((item) => render(item, imports)).join('');
    if (typeof value === 'object') {
      if (typeof value.code !== 'string') throw new Error('interpolated a plain object');
      for (const item of value.imports) imports.add(item);
      return value.code;
    }
    const string = String(value);
    if (/\bundefined\b|\[object Object\]/.test(string)) throw new Error(`rendered "${string}"`);
    return string;
  };

  const code = (strings, ...values) => {
    const imports = new Set();
    const text = strings.reduce(
      (result, part, index) => result + render(values[index - 1], imports) + part
    );
    return { code: text, imports: [...imports] };
  };

  const createHandle = ({ name, key, values, swaps }) => {
    const component = components.get(key);
    const label = component?.name ?? name;
    const defaults = component ? defaultsOf(component) : { values: {}, swaps: {} };
    const allValues = { ...defaults.values, ...values };
    const allSwaps = { ...defaults.swaps, ...swaps };

    const read = (property, type) => {
      const definition = component?.props?.[property];
      if (component && !definition) throw new Error(`"${label}" has no property "${property}"`);
      if (definition && type && definition.type !== type) {
        throw new Error(`"${label}" property "${property}" is ${definition.type}, not ${type}`);
      }
      if (!(property in allValues)) throw new Error(`"${label}" has no value for "${property}"`);
      return allValues[property];
    };

    const layers = () => {
      const layout = component?.layouts?.find(({ variants }) =>
        variants.some((variant) =>
          Object.entries(parseVariant(variant)).every(([prop, value]) => allValues[prop] === value)
        )
      );
      return (layout?.layers ?? [])
        .filter(
          ({ hidden, shownBy = [] }) =>
            includeHidden || (!hidden && shownBy.every((property) => allValues[property]))
        )
        .map((layer) => {
          if (layer.type === 'TEXT') {
            const textContent = layer.textFrom ? allValues[layer.textFrom] : layer.text;
            return { type: 'TEXT', name: layer.name, textContent };
          }
          const swap = layer.swappedBy && allSwaps[layer.swappedBy];
          return createHandle(swap ? { ...swap, name: layer.name } : layer);
        });
    };

    const handle = {
      type: 'INSTANCE',
      name,
      get children() {
        return layers();
      },
      properties: Object.fromEntries(
        Object.entries(allValues).map(([property, value]) => [property, { value }])
      ),
      getString: (property) => read(property, 'TEXT'),
      getPropertyValue: (property) => read(property),
      getBoolean: (property, mapping) => {
        const value = read(property, 'BOOLEAN');
        return mapping ? mapping[value] : value;
      },
      getEnum: (property, mapping) => {
        const value = read(property, 'VARIANT');
        const options = component?.props[property].options ?? [value];
        const missing = options.filter((option) => !(option in mapping));
        const extra = component ? Object.keys(mapping).filter((k) => !options.includes(k)) : [];
        if (missing.length) throw new Error(`"${label}" ${property} is missing: ${missing}`);
        if (extra.length) throw new Error(`"${label}" ${property} has no option: ${extra}`);
        return mapping[value];
      },
      getInstanceSwap: (property) => {
        if (!(property in allSwaps)) throw new Error(`"${label}" has no swap "${property}"`);
        return allSwaps[property] ? createHandle(allSwaps[property]) : undefined;
      },
      findInstance: (layerName) => {
        const found = layers().find((l) => l.type === 'INSTANCE' && l.name === layerName);
        if (component) recordLookup(label, layerName, Boolean(found));
        return found ?? { type: 'ERROR' };
      },
      findLayers: (selector) => {
        const found = layers().filter(selector);
        if (component) {
          for (const literal of stack.at(-1).template.literals) {
            if (selector({ type: 'INSTANCE', name: literal, properties: {} })) {
              recordLookup(label, literal, found.length > 0);
            }
          }
        }
        return found;
      },
      hasCodeConnect: () => templates.has(key),
      executeTemplate: () => {
        const template = templates.get(key);
        if (!template) return { example: { code: `{/* ${name} */}`, imports: [] } };
        const result = run(template, handle);
        const { code: text, imports } = result.example;
        return {
          example: { code: text, imports: [...new Set([...(result.imports ?? []), ...imports])] },
          metadata: result.metadata,
        };
      },
    };
    return handle;
  };

  const load = (file) => {
    if (!modules.has(file)) {
      const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2023 },
      });
      modules.set(file, new Function('require', 'exports', outputText));
    }
    const exports = {};
    modules.get(file)((request) => {
      if (request === 'figma') return { __esModule: true, default: figma };
      const target = path.resolve(path.dirname(file), `${request}.ts`);
      if (!existsSync(target)) throw new Error(`cannot resolve ${request}`);
      return load(target);
    }, exports);
    return exports;
  };

  const figma = {
    code,
    get selectedInstance() {
      return stack.at(-1).instance;
    },
    get batch() {
      return stack.at(-1).template.batch;
    },
  };

  const run = (template, instance) => {
    stack.push({ template, instance });
    try {
      return load(template.file).default;
    } finally {
      stack.pop();
    }
  };

  const recordLookups = (value) => {
    isRecording = value;
  };

  return { createHandle, lookups, recordLookups };
};
