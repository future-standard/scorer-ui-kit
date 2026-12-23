// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=1366-34735
// source=packages/ui-lib/src/Misc/molecules/Pagination.tsx
// component=Pagination
import figma from 'figma';
import { childInstance, element, listAttr, published, quote } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const pagination = childInstance(instance, 'Pagination');
const toNumber = (value: string | undefined) => Number(value) || 1;

const perPage = instance.getBoolean('Show Items Per Page')
  ? childInstance(instance, 'Result Per Page')
  : undefined;
const items = (perPage && published(childInstance(perPage, 'Select'), 'value')) || '10';

export default {
  example: figma.code`${element(
    'Pagination',
    `activePage={${toNumber(pagination?.getString('Current Page'))}}`,
    `totalPages={${toNumber(pagination?.getString('Total Pages'))}}`,
    listAttr('itemsOptions', [`{ value: ${toNumber(items)}, textValue: ${quote(items)} }`]),
    'onPageChange={handlePageChange}',
    'onItemsChange={handleItemsChange}'
  )}`,
  imports: [`import { Pagination } from 'scorer-ui-kit'`],
  id: 'pagination',
  metadata: { nestable: true },
};
