// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=199-43603
// source=packages/ui-lib/src/Filters/organisms/FilterBar.tsx
// component=FilterBar
import figma from 'figma';
import {
  attr,
  element,
  instancesNamed,
  listAttr,
  published,
  quote,
  shownInstances,
} from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const isFilters = instance.getEnum('Type', { Default: true, Actions: false });

const searchers = shownInstances(instance, 'Filter', [
  true,
  instance.getBoolean('Show Extra Search'),
]).map(
  (search, index) =>
    `{ id: 'search-${index + 1}', placeholder: ${quote(published(search, 'placeholder') ?? '')} }`
);

const dropdowns = instancesNamed(instance, 'Filter/Buttons')
  .filter((button) => published(button, 'type') === 'dropdown')
  .map((button, index) => {
    const icon = published(button, 'icon') ?? 'NoIcon';
    const label = quote(published(button, 'label') ?? '');
    return `{ id: 'filter-${index + 1}', buttonIcon: '${icon}', buttonText: ${label}, list: options }`;
  });

const filterBar = figma.code`${element(
  'FilterBar',
  listAttr('searchersConfig', searchers),
  listAttr('dropdownsConfig', dropdowns),
  'totalResults={totalResults}',
  'onChangeCallback={handleChange}'
)}`;

// The last button ends the selection, and ActionsBar takes it separately.
const buttons = instancesNamed(instance, 'Button').map((button) => ({
  label: published(button, 'label') ?? '',
  design: published(button, 'design'),
}));
const actions = buttons
  .slice(0, -1)
  .map(({ label, design }) => `{ text: ${quote(label)}, icon: 'NoIcon', design: '${design}' }`);

const actionsBar = figma.code`${element(
  'ActionsBar',
  `title='Actions:'`,
  attr('finishTextButton', buttons.at(-1)?.label),
  listAttr('actionButtons', actions)
)}`;

export default {
  example: isFilters ? filterBar : actionsBar,
  imports: [`import { ${isFilters ? 'FilterBar' : 'ActionsBar'} } from 'scorer-ui-kit'`],
  id: 'filter-bar',
  metadata: { nestable: true },
};
