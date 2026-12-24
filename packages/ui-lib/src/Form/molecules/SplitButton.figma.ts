// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=1475-23224
// source=packages/ui-lib/src/Form/molecules/SplitButton.tsx
// component=SplitButton
import figma from 'figma';
import {
  childInstance,
  element,
  iconEntry,
  listAttr,
  quote,
  shownInstances,
} from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const design = instance.getEnum('Theme', {
  Primary: 'primary',
  Secondary: 'secondary',
  Danger: 'warning',
  'Text Only': 'text-only',
  Outline: 'outline',
});
const isOpen = instance.getEnum('State', { Default: false, Open: true });
const extraOptions = [2, 3, 4, 5].map((slot) => instance.getBoolean(`Show Option ${slot}`));

// The open variant draws two layers for "Show Option 5".
const shows = isOpen ? [true, ...extraOptions, extraOptions[3]] : [true];
const entries = shownInstances(instance, 'Multi-Action Button/Options', shows).map(
  (option, index) => {
    const fields = [`id: 'option-${index + 1}'`, `text: ${quote(option.getString('Label'))}`];
    if (option.getBoolean('With Icon')) fields.push(iconEntry(childInstance(option, 'Icon')));
    if (
      option.getEnum('State', {
        Default: false,
        Hover: false,
        Active: false,
        Loading: false,
        Disabled: true,
      })
    ) {
      fields.push('disabled: true');
    }
    return `{ ${fields.join(', ')} }`;
  }
);
if (!isOpen) {
  for (const _ of extraOptions.filter(Boolean)) {
    const position = entries.length + 1;
    entries.push(`{ id: 'option-${position}', text: 'Option ${position}' }`);
  }
}

export default {
  example: figma.code`${element(
    'SplitButton',
    `design='${design}'`,
    `mainButtonId='option-1'`,
    listAttr('buttonList', entries)
  )}`,
  imports: [`import { SplitButton } from 'scorer-ui-kit'`],
  id: 'split-button',
  metadata: { nestable: true },
};
