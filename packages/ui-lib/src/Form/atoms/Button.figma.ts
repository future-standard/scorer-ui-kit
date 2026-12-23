// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=22-16590
// source=packages/ui-lib/src/Form/atoms/Button.tsx
// component=Button
import figma from 'figma';
import { attrs, childInstance, iconAttr, text } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const label = instance.getString('Label');
const design = instance.getEnum('Theme', {
  Primary: 'primary',
  Secondary: 'secondary',
  Danger: 'warning',
  'Text Only': 'text-only',
  Outline: 'outline',
});
const state = instance.getEnum('State', {
  Default: 'default',
  Disabled: 'disabled',
  Loading: 'loading',
  'Hover / Focus': 'default',
  Active: 'default',
});
const shadow = instance.getEnum('Shadow', { True: true, False: false });
const hasIcon = instance.getBoolean('Icon');
const loaderOnLeft = instance.getBoolean('Loader (Left)');

const component = state === 'loading' ? 'ButtonWithLoading' : hasIcon ? 'ButtonWithIcon' : 'Button';

const props = attrs(
  `design='${design}'`,
  component === 'ButtonWithIcon' && iconAttr(childInstance(instance, 'Icon')),
  component === 'ButtonWithIcon' && `position='left'`,
  component === 'ButtonWithLoading' && 'loading',
  component === 'ButtonWithLoading' && `position='${loaderOnLeft ? 'left' : 'right'}'`,
  shadow && 'shadow',
  state === 'disabled' && 'disabled',
  'onClick={handleClick}'
);

export default {
  example: figma.code`<${component}${props}>${text(label)}</${component}>`,
  imports: [`import { ${component} } from 'scorer-ui-kit'`],
  id: 'button',
  metadata: { nestable: true, props: { label, design } },
};
