// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=73-915
// source=packages/ui-lib/src/Form/atoms/RadioButton.tsx
// component=RadioButton
import figma from 'figma';
import { element } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const selected = instance.getEnum('Selection', { Default: false, Selected: true });
const disabled = instance.getEnum('State', { Default: false, Hover: false, Disabled: true });

export default {
  example: figma.code`${element(
    'RadioButton',
    `id='option'`,
    `name='options'`,
    `value='option'`,
    selected && `currentChecked='option'`,
    disabled && 'disabled',
    'onChangeCallback={handleChange}'
  )}`,
  imports: [`import { RadioButton } from 'scorer-ui-kit'`],
  id: 'radio-button',
  metadata: { nestable: true },
};
