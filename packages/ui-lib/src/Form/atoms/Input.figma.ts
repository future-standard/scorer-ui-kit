// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=55-6907
// source=packages/ui-lib/src/Form/atoms/Input.tsx
// component=Input
import figma from 'figma';
import { attr, childInstance, element, iconAttr } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const fieldState = instance.getEnum('State', {
  Default: 'default',
  Disabled: 'disabled',
  Required: 'required',
  Invalid: 'invalid',
  Valid: 'valid',
  Processing: 'processing',
});
const hasValue = instance.getEnum('Value State', { Default: true, Placeholder: false });
const hasAction = instance.getEnum('Has Action', { True: true, False: false });

const content = [
  attr('placeholder', instance.getString('Placeholder')),
  hasValue ? attr('defaultValue', instance.getString('Value')) : undefined,
].filter(Boolean);
const action = hasAction
  ? [iconAttr(childInstance(instance, 'Icon'), 'actionIcon'), 'actionCallback={handleAction}']
  : [];

export default {
  example: figma.code`${element('Input', `name='field'`, `fieldState='${fieldState}'`, ...content, ...action)}`,
  imports: [`import { Input } from 'scorer-ui-kit'`],
  id: 'input',
  metadata: {
    nestable: true,
    props: { fieldState, content: content.join('\n'), action: action.join('\n') },
  },
};
