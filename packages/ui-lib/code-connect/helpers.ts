import figma from 'figma';

type Instance = typeof figma.selectedInstance;
type Layer = ReturnType<Instance['findLayers']>[number];
type InstanceLayer = Extract<Layer, { type: 'INSTANCE' }>;
type Snippet = ReturnType<typeof figma.code>;
type Example = ReturnType<InstanceLayer['executeTemplate']>['example'];

/** Quotes a string for use inside a JS expression. */
export const quote = (value: string) =>
  /['\\\n]/.test(value) ? JSON.stringify(value) : `'${value}'`;

/** `name='value'`, falling back to an expression when the text cannot sit in single quotes. */
export const attr = (name: string, value: string | undefined) => {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  return /['\\\n]/.test(trimmed) ? `${name}={${JSON.stringify(trimmed)}}` : `${name}='${trimmed}'`;
};

/** Text for a JSX child position. */
export const text = (value: string) =>
  /[{}<>]/.test(value) ? `{${JSON.stringify(value)}}` : value;

type Attribute = string | false | null | undefined;

/** The attributes that apply, one per line. */
export const attrLines = (...list: Attribute[]) =>
  list
    .filter(Boolean)
    .map((item) => `\n  ${String(item).replace(/\n/g, '\n  ')}`)
    .join('');

/** The attributes that apply, on one line while they fit and one per line otherwise. */
export const attrs = (...list: Attribute[]) => {
  const present = list.filter(Boolean);
  if (!present.length) return '';
  const inline = ` ${present.join(' ')}`;
  return inline.length <= 72 && !inline.includes('\n') ? inline : `${attrLines(...list)}\n`;
};

/** A self-closing element. */
export const element = (name: string, ...list: Attribute[]) => {
  const props = attrs(...list);
  return `<${name}${props}${props.endsWith('\n') ? '/>' : ' />'}`;
};

/** `name={[...]}` with one entry per line. */
export const listAttr = (name: string, entries: string[]) =>
  entries.length
    ? `${name}={[\n${entries.map((entry) => `  ${entry},`).join('\n')}\n]}`
    : `${name}={[]}`;

/** Snippets are objects, so they can only be combined by a tagged template, never by `join`. */
export const lines = (snippets: (Snippet | Example | string)[]) =>
  snippets.reduce<Snippet | Example | string>(
    (result, snippet) => (result === '' ? snippet : figma.code`${result}\n${snippet}`),
    ''
  );

export const instancesNamed = (parent: Instance | InstanceLayer, name: string) =>
  parent.findLayers((layer) => layer.type === 'INSTANCE' && layer.name === name) as InstanceLayer[];

export const isInstance = (layer: Layer | null | undefined): layer is InstanceLayer =>
  layer?.type === 'INSTANCE';

export const childInstance = (parent: Instance | InstanceLayer, name: string) => {
  const layer = parent.findInstance(name);
  return isInstance(layer) ? layer : undefined;
};

const NO_ICON = { icon: undefined, figmaName: undefined };

/** Reads the names published by the icon templates for an icon, or for the `Icon` wrapper. */
export const readIcon = (
  layer: Layer | null | undefined
): { icon?: string; figmaName?: string } => {
  if (!isInstance(layer)) return NO_ICON;
  const props = layer.executeTemplate().metadata?.props;
  return {
    icon: props?.icon as string | undefined,
    figmaName: (props?.figmaName as string | undefined) ?? layer.name,
  };
};

const missingIcon = (figmaName: string | undefined) =>
  `/* no code icon for ${figmaName ?? 'this layer'} */`;

/** `icon='Name'`, or `NoIcon` with a visible note when the design uses an icon the code lacks. */
export const iconAttr = (layer: Layer | null | undefined, name = 'icon') => {
  const { icon, figmaName } = readIcon(layer);
  return icon ? `${name}='${icon}'` : `${name}='NoIcon' ${missingIcon(figmaName)}`;
};

/** The same value as an object entry, for config-driven components. */
export const iconEntry = (layer: Layer | null | undefined, name = 'icon') => {
  const { icon, figmaName } = readIcon(layer);
  return icon ? `${name}: '${icon}'` : `${name}: 'NoIcon' ${missingIcon(figmaName)}`;
};

/**
 * The child instances whose "Show X" property is on. `shows` has one flag per layer, in layer
 * order. The Figma runtime may or may not leave hidden layers out of a search, so filter by flag
 * only when every layer came back.
 */
export const shownInstances = (
  parent: Instance | InstanceLayer,
  name: string,
  shows: boolean[]
) => {
  const layers = instancesNamed(parent, name);
  return layers.length === shows.length ? layers.filter((_, index) => shows[index]) : layers;
};

/** A string another template published in `metadata.props`. */
export const published = (layer: Layer | null | undefined, name: string) =>
  isInstance(layer)
    ? (layer.executeTemplate().metadata?.props?.[name] as string | undefined)
    : undefined;
