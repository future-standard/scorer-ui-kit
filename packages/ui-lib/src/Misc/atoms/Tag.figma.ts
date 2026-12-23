// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=187-10614
// source=packages/ui-lib/src/Misc/atoms/Tag.tsx
// component=Tag
import figma from 'figma';
import { attr, childInstance, element, iconAttr } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const tagSize = instance.getEnum('Size', { Compact: 'compact', Default: 'default' });
const noBorder = instance.getEnum('Type', { Inline: true, Default: false });

export default {
  example: figma.code`${element(
    'Tag',
    iconAttr(childInstance(instance, 'Icon')),
    attr('label', instance.getString('Label')),
    `tagSize='${tagSize}'`,
    noBorder && 'noBorder'
  )}`,
  imports: [`import { Tag } from 'scorer-ui-kit'`],
  id: 'tag',
  metadata: { nestable: true },
};
