// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=2191-7765
// source=packages/ui-lib/src/Alerts/atom/Tooltip.tsx
// component=Tooltip
import figma from 'figma';
import { attr, childInstance, element, iconAttr } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const type = instance.getEnum('Theme', {
  Default: 'neutral',
  Success: 'success',
  Danger: 'warning',
  Information: 'info',
});

// "Side" is the edge the arrow sits on, so the tooltip opens towards the opposite side of its target.
const positions = {
  Top: { Start: 'bottom-right', Center: 'bottom', End: 'bottom-left' },
  Bottom: { Start: 'top-right', Center: 'top', End: 'top-left' },
  Left: { Start: 'right-bottom', Center: 'right', End: 'right-top' },
  Right: { Start: 'left-bottom', Center: 'left', End: 'left-top' },
};
const tooltipPosition = instance.getEnum(
  'Position',
  instance.getEnum('Side', positions) ?? positions.Top
);

export default {
  example: figma.code`${element(
    'Tooltip',
    'tooltipFor={targetRef}',
    attr('message', instance.getString('Text')),
    `type='${type}'`,
    `tooltipPosition='${tooltipPosition}'`,
    instance.getBoolean('Show Icon') && iconAttr(childInstance(instance, 'Icon'))
  )}`,
  imports: [`import { Tooltip } from 'scorer-ui-kit'`],
  id: 'tooltip',
  metadata: { nestable: true },
};
