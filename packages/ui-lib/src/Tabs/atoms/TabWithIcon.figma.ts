// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=38-2799
// source=packages/ui-lib/src/Tabs/atoms/TabWithIcon.tsx
// component=TabWithIcon
import figma from 'figma';
import { attr, childInstance, element, iconAttr } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

export default {
  example: figma.code`${element(
    'TabWithIcon',
    `tabFor='tab-1'`,
    iconAttr(childInstance(instance, 'Icon')),
    attr('title', instance.getString('Label')),
    attr('subtitle', instance.getString('Subtext'))
  )}`,
  imports: [`import { TabWithIcon } from 'scorer-ui-kit'`],
  id: 'tab-with-icon',
  metadata: { nestable: true },
};
