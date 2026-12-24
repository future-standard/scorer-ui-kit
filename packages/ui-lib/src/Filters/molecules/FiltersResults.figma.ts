// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=27-22577
// source=packages/ui-lib/src/Filters/molecules/FiltersResults.tsx
// component=FiltersResults
import figma from 'figma';
import { childInstance, element, iconEntry, listAttr, quote } from '../../../code-connect/helpers';

// Each condition layer has its own name, so they are recognised by their "Label" property.
const conditions = figma.selectedInstance.findLayers(
  (layer) => layer.type === 'INSTANCE' && 'Label' in layer.properties
);

const labels = conditions.flatMap((condition, index) => {
  if (condition.type !== 'INSTANCE') return [];
  const label = quote(condition.getString('Label'));
  const icon = iconEntry(childInstance(condition, 'Icon'));
  return `{ filterId: 'filter-${index + 1}', type: 'dropdown', ${icon}, item: { text: ${label}, value: ${label} } }`;
});

export default {
  example: figma.code`${element(
    'FiltersResults',
    listAttr('labelLists', labels),
    'totalResults={totalResults}',
    'onRemoveFilter={handleRemove}',
    'onClearAll={handleClearAll}'
  )}`,
  imports: [`import { FiltersResults } from 'scorer-ui-kit'`],
  id: 'filters-results',
  metadata: { nestable: true },
};
