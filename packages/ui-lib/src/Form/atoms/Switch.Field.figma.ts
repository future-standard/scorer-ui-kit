// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=95-4926
// source=packages/ui-lib/src/Form/atoms/Switch.tsx
// component=Switch
import figma from 'figma';
import { attr, childInstance, element, published } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

export default {
  example: figma.code`${element(
    'Switch',
    attr('labelText', instance.getString('Title')),
    published(childInstance(instance, 'Switch'), 'attributes')
  )}`,
  imports: [`import { Switch } from 'scorer-ui-kit'`],
  id: 'field-switch',
  metadata: { nestable: true },
};
