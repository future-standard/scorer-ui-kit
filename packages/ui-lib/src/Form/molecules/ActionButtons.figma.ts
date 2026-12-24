// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=156-4707
// source=packages/ui-lib/src/Form/molecules/ActionButtons.tsx
// component=ActionButtons
import figma from 'figma';
import {
  childInstance,
  element,
  iconEntry,
  lines,
  listAttr,
  shownInstances,
} from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const type = instance.getEnum('Type', { Icons: 'icons', Text: 'text', Multi: 'multi' });
const slots = [1, 2, 3, 4, 5];
const shows = slots.map((slot) => instance.getBoolean(`Show Button ${slot}`));

const icons = slots
  .filter((_, index) => shows[index])
  .map(
    (slot) => `{ ${iconEntry(instance.getInstanceSwap(`Icon ${slot}`))}, onClick: handleClick }`
  );
const buttons = shownInstances(instance, 'Button', shows).map(
  (button) => button.executeTemplate().example
);
const splitButton = shows[0] ? childInstance(instance, 'Multi-Action Button') : undefined;

const iconButtons = figma.code`${element('ActionButtons', listAttr('buttonsConfig', icons))}`;
const textButtons = figma.code`<>
${lines(buttons)}
</>`;
const multiButton = figma.code`<>${splitButton?.executeTemplate().example ?? ''}</>`;

export default {
  example: type === 'icons' ? iconButtons : type === 'text' ? textButtons : multiButton,
  imports: type === 'icons' ? [`import { ActionButtons } from 'scorer-ui-kit'`] : [],
  id: 'action-buttons',
  metadata: { nestable: true },
};
