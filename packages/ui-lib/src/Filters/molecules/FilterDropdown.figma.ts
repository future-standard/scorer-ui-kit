// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=27-22596
// source=packages/ui-lib/src/Filters/molecules/FilterDropdown.tsx
// component=FilterDropdown
import figma from 'figma';
import { childInstance, element } from '../../../code-connect/helpers';

const container = childInstance(figma.selectedInstance, 'Filter Dropdown/Parts/Container');

export default {
  example: figma.code`${element(
    'FilterDropdown',
    `buttonIcon='MetaCategories'`,
    `buttonText='Categories'`,
    `optionType='checkbox'`,
    'hasOptionsFilter',
    container?.getBoolean('Show Dropdown Controls') && 'hasApply',
    'list={options}',
    'selected={selected}',
    'onSelect={setSelected}'
  )}`,
  imports: [`import { FilterDropdown } from 'scorer-ui-kit'`],
  id: 'filter-dropdown',
  metadata: { nestable: true },
};
