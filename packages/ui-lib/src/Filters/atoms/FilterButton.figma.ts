// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=28-27067
// source=packages/ui-lib/src/Filters/atoms/FilterButton.tsx
// component=FilterButton
import figma from 'figma';
import {
  attr,
  attrs,
  childInstance,
  element,
  iconAttr,
  iconEntry,
  listAttr,
  quote,
  readIcon,
  text,
} from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const type = instance.getEnum('Type', {
  Default: 'dropdown',
  Action: 'action',
  'Additional Control': 'sort',
  'Additional Toggle': 'toggle',
});
const label = instance.getString('Label');
const value = instance.getString('Sorted By');
const icon = childInstance(instance, 'Icon');

const filterButton = figma.code`<FilterButton${attrs(
  iconAttr(icon),
  type === 'sort' && `design='basic'`,
  type !== 'action' && 'hasFlipArrow',
  'onClick={handleClick}'
)}>${text(type === 'sort' ? `Sorted By: ${value}` : label)}</FilterButton>`;

// ToggleButton alternates between exactly two options, and the design shows the selected one.
const toggleButton = figma.code`${element(
  'ToggleButton',
  attr('categoryLabel', 'Layout'),
  listAttr('options', [
    `{ text: ${quote(value)}, value: ${quote(value)}, ${iconEntry(icon)} }`,
    'otherOption',
  ]),
  'selectedIndex={0}',
  'onToggle={handleToggle}'
)}`;

const component = type === 'toggle' ? 'ToggleButton' : 'FilterButton';

export default {
  example: type === 'toggle' ? toggleButton : filterButton,
  imports: [`import { ${component} } from 'scorer-ui-kit'`],
  id: 'filter-button',
  metadata: { nestable: true, props: { label, type, icon: readIcon(icon).icon } },
};
