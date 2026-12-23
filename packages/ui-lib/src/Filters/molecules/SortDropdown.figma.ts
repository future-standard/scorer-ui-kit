// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=3542-59400
// source=packages/ui-lib/src/Filters/molecules/SortDropdown.tsx
// component=SortDropdown
import figma from 'figma';

export default {
  example: figma.code`<SortDropdown
  buttonText='Sorted By'
  list={options}
  selected={selected}
  isSortAscending={isSortAscending}
  onSelect={handleSort}
/>`,
  imports: [`import { SortDropdown } from 'scorer-ui-kit'`],
  id: 'sort-dropdown',
  metadata: { nestable: true },
};
