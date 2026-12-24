// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=41-5464
// source=packages/ui-lib/src/Form/atoms/Checkbox.tsx
// component=Checkbox
import figma from 'figma';
import { element } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const selection = instance.getEnum('Selection', {
  Default: undefined,
  Selected: 'checked',
  Indeterminate: 'indeterminate',
});
const disabled = instance.getEnum('State', { Default: false, Hover: false, Disabled: true });

export default {
  example: figma.code`${element(
    'Checkbox',
    selection,
    disabled && 'disabled',
    'onChangeCallback={handleChange}'
  )}`,
  imports: [`import { Checkbox } from 'scorer-ui-kit'`],
  id: 'checkbox',
  metadata: { nestable: true },
};
