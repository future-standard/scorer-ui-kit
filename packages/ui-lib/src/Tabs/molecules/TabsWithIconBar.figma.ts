// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=0-1069
// source=packages/ui-lib/src/Tabs/molecules/TabsWithIconBar.tsx
// component=TabsWithIconBar
import figma from 'figma';
import {
  childInstance,
  element,
  iconEntry,
  listAttr,
  quote,
  shownInstances,
} from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const shows = [1, 2, 3, 4, 5].map((slot) => instance.getBoolean(`Show Tab ${slot}`));
const tabs = shownInstances(instance, 'Tabs (Advanced)/Tab', shows);
const activeIndex = tabs.findIndex((tab) =>
  tab.getEnum('State', { Active: true, Default: false, Hover: false })
);

const entries = tabs.map((tab, index) => {
  const subtitle = tab.getString('Subtext');
  return `{ ${[
    `tabFor: 'tab-${index + 1}'`,
    iconEntry(childInstance(tab, 'Icon')),
    `title: ${quote(tab.getString('Label'))}`,
    ...(subtitle ? [`subtitle: ${quote(subtitle)}`] : []),
  ].join(', ')} }`;
});

export default {
  example: figma.code`${element(
    'TabsWithIconBar',
    `defaultTabId='tab-${Math.max(activeIndex, 0) + 1}'`,
    listAttr('tabList', entries)
  )}`,
  imports: [`import { TabsWithIconBar } from 'scorer-ui-kit'`],
  id: 'tabs-with-icon-bar',
  metadata: { nestable: true },
};
