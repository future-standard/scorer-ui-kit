// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=232-3806
// source=packages/ui-lib/src/Filters/molecules/DatePicker.tsx
// component=DatePicker
import figma from 'figma';
import { childInstance, element } from '../../../code-connect/helpers';

const container = childInstance(figma.selectedInstance, 'Filter Dropdown/Parts/Container');
const hasApply = container?.getBoolean('Show Dropdown Controls');

export default {
  example: figma.code`${element(
    'DatePicker',
    'initialValue={dateRange}',
    'updateCallback={setDateRange}',
    hasApply && 'hasApply',
    hasApply && 'applyCallback={handleApply}',
    hasApply && 'cancelCallback={handleCancel}'
  )}`,
  imports: [`import { DatePicker } from 'scorer-ui-kit'`],
  id: 'date-picker',
  metadata: { nestable: true },
};
