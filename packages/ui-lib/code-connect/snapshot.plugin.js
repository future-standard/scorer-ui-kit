// Runs inside Figma through the MCP `use_figma` tool, not in Node. It only reads.
// See CODE_CONNECT_GUIDE.md, "Refreshing the snapshot".
const NODE_IDS = [
  '22:16590', '1475:23224', '1547:335', '55:6907', '0:1165', '1309:19810', '56:6920', '2237:6013',
  '41:5464', '73:915', '95:4886', '95:4416', '74:1345', '95:4926', '80:2773', '81:5003',
  '2191:7765', '92:4083', '187:10614', '187:21244', '71:386', '71:98', '0:1069', '38:2799',
  '1322:26336', '1324:27356', '1324:27286', '1380:83037', '1322:26304', '1322:26316',
  '1366:34735', '1366:34590', '1366:34700', '28:27067', '3225:31310', '18:15957', '15:9339',
  '0:947', '0:2211', '0:2219', '27:22596', '3542:59400', '232:3806', '199:43603', '198:42713',
  '27:22577', '27:22572', '161:11066', '161:11067', '161:13607', '2836:26119', '145:2888',
  '156:4707', '3454:58927', '0:2224', '1334:35734',
];
// Run once per batch (0, 1, ...) until every id is covered: use_figma caps a return value at 64 KB.
const BATCH = 0;
const BATCH_SIZE = 27;

const bare = (name) => name.split('#')[0];
const ownerOf = (main) => (main?.parent?.type === 'COMPONENT_SET' ? main.parent : main);

const readInstance = async (node) => {
  const owner = ownerOf(await node.getMainComponentAsync());
  const values = {};
  const swaps = {};
  for (const [name, property] of Object.entries(node.componentProperties)) {
    if (property.type === 'INSTANCE_SWAP') {
      const target = ownerOf(await figma.getNodeByIdAsync(property.value));
      swaps[bare(name)] = target ? { name: target.name, key: target.key } : null;
    } else {
      values[bare(name)] = property.value;
    }
  }
  return { component: owner?.name, key: owner?.key, values, swaps };
};

const readLayers = async (node, inheritedShownBy, layers) => {
  for (const child of node.children ?? []) {
    const refs = child.componentPropertyReferences ?? {};
    const shownBy = refs.visible ? [...inheritedShownBy, bare(refs.visible)] : inheritedShownBy;
    const base = { name: child.name };
    if (shownBy.length) base.shownBy = shownBy;
    if (!child.visible && !refs.visible) base.hidden = true;
    if (child.type === 'INSTANCE') {
      if (refs.mainComponent) base.swappedBy = bare(refs.mainComponent);
      layers.push({ type: 'INSTANCE', ...base, ...(await readInstance(child)) });
    } else if (child.type === 'TEXT') {
      if (refs.characters) base.textFrom = bare(refs.characters);
      layers.push({ type: 'TEXT', ...base, text: child.characters.slice(0, 80) });
    } else {
      await readLayers(child, shownBy, layers);
    }
  }
  return layers;
};

// Layers repeat heavily across variants, so each distinct one is returned once.
const layerTable = [];
const layerIndex = new Map();
const intern = (layer) => {
  const json = JSON.stringify(layer);
  if (!layerIndex.has(json)) layerIndex.set(json, layerTable.push(layer) - 1);
  return layerIndex.get(json);
};

const components = {};
for (const id of NODE_IDS.slice(BATCH * BATCH_SIZE, (BATCH + 1) * BATCH_SIZE)) {
  const node = await figma.getNodeByIdAsync(id);
  if (!node) {
    components[id] = null;
    continue;
  }
  const props = {};
  for (const [name, definition] of Object.entries(node.componentPropertyDefinitions)) {
    const { type, defaultValue, variantOptions } = definition;
    props[bare(name)] = { type, default: defaultValue };
    if (variantOptions) props[bare(name)].options = variantOptions;
    if (type === 'INSTANCE_SWAP') {
      const target = ownerOf(await figma.getNodeByIdAsync(defaultValue));
      props[bare(name)].default = target ? { name: target.name, key: target.key } : null;
    }
  }
  const layouts = new Map();
  for (const variant of node.type === 'COMPONENT_SET' ? node.children : [node]) {
    const layers = (await readLayers(variant, [], [])).map(intern);
    const signature = JSON.stringify(layers);
    if (!layouts.has(signature)) layouts.set(signature, { variants: [], layers });
    layouts.get(signature).variants.push(node.type === 'COMPONENT_SET' ? variant.name : '');
  }
  components[id] = { name: node.name, key: node.key, props, layouts: [...layouts.values()] };
}
return JSON.stringify({ components, layers: layerTable });
