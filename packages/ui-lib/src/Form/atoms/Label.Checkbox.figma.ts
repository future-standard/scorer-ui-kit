// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=95-4416
// source=packages/ui-lib/src/Form/atoms/Label.tsx
// component=Label
import figma from 'figma';
import { attr, attrs, childInstance } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

// Both the checkbox and the radio field name this layer "Radio Button".
const control = childInstance(instance, 'Radio Button');

export default {
  example: figma.code`<Label${attrs(
    `htmlFor='option'`,
    attr('labelText', instance.getString('Label')),
    `direction='row-reverse'`
  )}>
  ${control?.executeTemplate().example}
</Label>`,
  imports: [`import { Label } from 'scorer-ui-kit'`],
  id: 'field-checkbox',
  metadata: { nestable: true },
};
