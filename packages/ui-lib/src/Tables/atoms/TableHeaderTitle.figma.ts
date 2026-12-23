// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=145-2888
// source=packages/ui-lib/src/Tables/index.ts
// component=ITableColumnConfig
import figma from 'figma';
import { childInstance, quote } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const alignment = instance.getEnum('Align', { Left: 'left', Center: 'center', Right: 'right' });
const sorting = instance.getEnum('Sorting', {
  None: 'none',
  Sortable: 'sortable',
  'Sorted (Asc)': 'ascending',
  'Sorted (Desc)': 'descending',
});
const sortable = instance.getBoolean('Sortable') && sorting !== 'none';
const header = instance.getBoolean('Show Header') ? instance.getString('Header') : '';
const group = instance.getBoolean('Show Grouping')
  ? childInstance(instance, 'Header/Group')
  : undefined;

const fields = [
  `header: ${quote(header)}`,
  group && `groupTitle: ${quote(group.getString('Group Label'))}`,
  sortable && 'sortable: true',
  sortable && sorting !== 'sortable' && 'sortActive: true',
  `alignment: '${alignment}'`,
  `cellStyle: 'normalImportance'`,
].filter(Boolean);

export default {
  example: figma.code`const columnConfig: ITableColumnConfig[] = [
  { ${fields.join(', ')} },
];`,
  imports: [`import type { ITableColumnConfig } from 'scorer-ui-kit'`],
  id: 'table-column',
  metadata: { nestable: true },
};
