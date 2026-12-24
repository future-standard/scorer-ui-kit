// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=80-2773
// source=packages/ui-lib/src/Alerts/atom/AlertBar.tsx
// component=AlertBar
import figma from 'figma';
import { attr, childInstance, element } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const type = instance.getEnum('Type', {
  Default: 'neutral',
  Error: 'error',
  Information: 'info',
  Success: 'success',
  Warning: 'warning',
});
const canClose =
  instance.getBoolean('Show Action') &&
  childInstance(instance, 'Action')?.getEnum('Type', { Close: true, Counter: false, Text: false });

export default {
  example: figma.code`${element(
    'AlertBar',
    `type='${type}'`,
    attr('message', instance.getString('Message')),
    !canClose && 'hideCloseButton'
  )}`,
  imports: [`import { AlertBar } from 'scorer-ui-kit'`],
  id: 'alert-bar',
  metadata: { nestable: true },
};
