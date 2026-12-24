// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=0-1165
// source=packages/ui-lib/src/Form/molecules/TextField.tsx
// component=TextField
import figma from 'figma';
import { attr, attrs, element, isInstance, published } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const label = instance.getString('Label');
const required = instance.getBoolean('Required Field');
const control = instance.getInstanceSwap('Instance');
const fieldState = published(control, 'fieldState');

// Only the Input template publishes a field state. Any other control goes inside a Label.
const example = fieldState
  ? figma.code`${element(
      'TextField',
      `name='field'`,
      attr('label', label),
      `fieldState='${fieldState}'`,
      required && 'required',
      published(control, 'content'),
      published(control, 'action')
    )}`
  : figma.code`<Label${attrs(`htmlFor='field'`, attr('labelText', label), required && 'required')}>
  ${isInstance(control) ? control.executeTemplate().example : ''}
</Label>`;

export default {
  example,
  imports: [`import { ${fieldState ? 'TextField' : 'Label'} } from 'scorer-ui-kit'`],
  id: 'text-field',
  metadata: { nestable: true },
};
