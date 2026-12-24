// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=71-98
// source=packages/ui-lib/src/Tabs/atoms/Tab.tsx
// component=Tab
import figma from 'figma';
import { text } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

export default {
  example: figma.code`<Tab tabFor='tab-1'>${text(instance.getString('Label'))}</Tab>`,
  imports: [`import { Tab } from 'scorer-ui-kit'`],
  id: 'tab',
  metadata: { nestable: true },
};
