// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=161-11067
// source=packages/ui-lib/src/Layouts/molecules/SplitLayout.tsx
// component=SplitLayout
import figma from 'figma';
import { isInstance } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const paneA = instance.getInstanceSwap('Pane A - Content');
const paneB = instance.getInstanceSwap('Pane B - Content');

export default {
  example: figma.code`<SplitLayout
  layout='horizontal'
  mainArea={{ content: <>${isInstance(paneA) ? paneA.executeTemplate().example : ''}</> }}
  sideArea={{ content: <>${isInstance(paneB) ? paneB.executeTemplate().example : ''}</> }}
/>`,
  imports: [`import { SplitLayout } from 'scorer-ui-kit'`],
  id: 'split-layout-horizontal',
  metadata: { nestable: true },
};
