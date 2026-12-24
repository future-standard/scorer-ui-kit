// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=1309-19810
// source=packages/ui-lib/src/Form/atoms/TextArea.tsx
// component=TextArea
import figma from 'figma';
import { attr, element } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const fieldState = instance.getEnum('State', {
  Default: 'default',
  'Read Only': 'default',
  Required: 'required',
  Error: 'invalid',
  Success: 'valid',
  Processing: 'processing',
});
const readOnly = instance.getPropertyValue('State') === 'Read Only';
const hasValue = instance.getEnum('Value State', { Default: true, Placeholder: false });

export default {
  example: figma.code`${element(
    'TextArea',
    `name='field'`,
    `fieldState='${fieldState}'`,
    readOnly && 'readOnly',
    attr('placeholder', instance.getString('Placeholder')),
    hasValue && attr('defaultValue', instance.getString('Value'))
  )}`,
  imports: [`import { TextArea } from 'scorer-ui-kit'`],
  id: 'text-area',
  metadata: { nestable: true },
};
