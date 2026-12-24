// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=0-947
// source=packages/ui-lib/src/Global/molecules/TopBar.tsx
// component=TopBar
import figma from 'figma';
import { attr, element } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const userType = instance.getBoolean('Show User Type') ? instance.getString('User Type') : '';

export default {
  example: figma.code`${element(
    'TopBar',
    attr('loggedInUser', userType) ?? 'loggedInUser={userName}',
    instance.getBoolean('Show Search') && 'hasSearch',
    instance.getBoolean('Notifications') && 'hasNotifications',
    instance.getBoolean('Custom') &&
      `customDrawer={{ icon: 'NoIcon', customComponent: <>{/* drawer content */}</> }}`
  )}`,
  imports: [`import { TopBar } from 'scorer-ui-kit'`],
  id: 'top-bar',
  metadata: { nestable: true },
};
