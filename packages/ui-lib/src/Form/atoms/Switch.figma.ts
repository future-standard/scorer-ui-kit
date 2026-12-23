// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=95-4886
// source=packages/ui-lib/src/Form/atoms/Switch.tsx
// component=Switch
import figma from 'figma';
import { element } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const position = instance.getEnum('Position', { Left: 'left', Right: 'right', Special: 'special' });
const theme = instance.getEnum('Style', {
  Off: 'off',
  On: 'on',
  Danger: 'danger',
  Locked: 'locked',
});
const state = instance.getEnum('State', {
  Default: undefined,
  Loading: 'loading',
  Disabled: 'disabled',
});
const specialState = theme === 'locked' ? 'locked' : 'failure';
const activeState = position === 'special' ? specialState : state;

const attributes = [
  position === 'left' && theme !== 'off' && `leftTheme='${theme}'`,
  position === 'right' && theme !== 'on' && `rightTheme='${theme}'`,
  position === 'right' && 'defaultChecked',
  activeState && `state='${activeState}'`,
  'onChangeCallback={handleChange}',
].filter(Boolean) as string[];

export default {
  example: figma.code`${element('Switch', ...attributes)}`,
  imports: [`import { Switch } from 'scorer-ui-kit'`],
  id: 'switch',
  metadata: { nestable: true, props: { attributes: attributes.join('\n') } },
};
