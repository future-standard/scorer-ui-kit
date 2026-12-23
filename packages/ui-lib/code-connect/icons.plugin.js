// Runs inside the SCORER Icons file through the MCP `use_figma` tool, not in Node. It only reads.
// See CODE_CONNECT_GUIDE.md, "Refreshing the snapshot".
const page = figma.root.children[0];
await page.loadAsync();
return JSON.stringify(
  Object.fromEntries(
    page.findAllWithCriteria({ types: ['COMPONENT'] }).map((node) => [node.id, [node.name, node.key]])
  )
);
