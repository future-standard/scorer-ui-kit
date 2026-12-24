// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=92-4083
// source=packages/ui-lib/src/Indicators/Spinner.tsx
// component=Spinner
import figma from 'figma';
import { element } from '../../code-connect/helpers';

const instance = figma.selectedInstance;

const styling = instance.getEnum('Style', {
  Primary: 'primary',
  Secondary: 'secondary',
  Danger: 'warning',
});
const size = instance.getEnum('Size', {
  Small: 'small',
  Medium: 'medium',
  Large: 'large',
  XLarge: 'xlarge',
});

export default {
  example: figma.code`${element('Spinner', `size='${size}'`, `styling='${styling}'`)}`,
  imports: [`import { Spinner } from 'scorer-ui-kit'`],
  id: 'spinner',
  metadata: { nestable: true },
};
