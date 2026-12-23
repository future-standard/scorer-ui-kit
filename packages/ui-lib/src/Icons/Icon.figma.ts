// url=https://www.figma.com/design/KYA4GLKC3BHt5cOAPK2azD/SCORER-Icons?node-id=9-34
// source=packages/ui-lib/src/Icons/Icon.tsx
// component=Icon
import figma from 'figma';
import { element, iconAttr, readIcon } from '../../code-connect/helpers';

const swapped = figma.selectedInstance.getInstanceSwap('Icon');

export default {
  example: figma.code`${element('Icon', iconAttr(swapped))}`,
  imports: [`import { Icon } from 'scorer-ui-kit'`],
  id: 'icon',
  metadata: { nestable: true, props: readIcon(swapped) },
};
