// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=71-386
// source=packages/ui-lib/src/Tabs/Tabs.tsx
// component=Tabs
import figma from 'figma';
import { shownInstances, text } from '../../code-connect/helpers';

const instance = figma.selectedInstance;

const shows = [1, 2, 3, 4, 5, 6].map((slot) => instance.getBoolean(`Show Tab ${slot}`));
const tabs = shownInstances(instance, 'Tabs (Basic)/Tab', shows).map((tab, index) => ({
  id: `tab-${index + 1}`,
  label: tab.getString('Label'),
  isActive: tab.getEnum('State', { Active: true, Default: false, Hover: false }),
}));
const defaultTabId = (tabs.find((tab) => tab.isActive) ?? tabs[0])?.id ?? '';

const tabLines = tabs.map(({ id, label }) => `    <Tab tabFor='${id}'>${text(label)}</Tab>`);
const contentLines = tabs.map(
  ({ id }) => `  <TabContent tabId='${id}'>{/* content */}</TabContent>`
);

export default {
  example: figma.code`<Tabs>
  <TabList defaultTabId='${defaultTabId}'>
${tabLines.join('\n')}
  </TabList>
${contentLines.join('\n')}
</Tabs>`,
  imports: [`import { Tab, TabContent, TabList, Tabs } from 'scorer-ui-kit'`],
  id: 'tabs',
  metadata: { nestable: true },
};
