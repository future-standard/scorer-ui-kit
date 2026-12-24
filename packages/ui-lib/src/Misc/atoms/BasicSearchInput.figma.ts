// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=3225-31310
// source=packages/ui-lib/src/Misc/atoms/BasicSearchInput.tsx
// component=BasicSearchInput
import figma from 'figma';
import { attr, element } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const placeholder = instance.getString('Placeholder');
const hasValue = instance.getEnum('State', { Placeholder: false, Value: true, Active: true });
const hasCross = instance.getBoolean('Show Close');

export default {
  example: figma.code`${element(
    'BasicSearchInput',
    attr('placeholder', placeholder),
    hasValue && attr('defaultValue', instance.getString('Value')),
    hasCross && 'hasCrossButton',
    hasCross && 'onCrossClick={handleClear}'
  )}`,
  imports: [`import { BasicSearchInput } from 'scorer-ui-kit'`],
  id: 'basic-search-input',
  metadata: { nestable: true, props: { placeholder } },
};
