// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=56-6920
// source=packages/ui-lib/src/Form/atoms/SelectField.tsx
// component=SelectField
import figma from 'figma';
import { attr, attrs, iconAttr, instancesNamed, text } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const value = instance.getString('Value');
const hasValue = instance.getEnum('Value State', { Default: true, Placeholder: false });
const isCompact = instance.getEnum('Size', { Compact: true, Default: false });

// The second "Icon" layer is the arrow, which SelectField draws by itself.
const [leadIcon] = instancesNamed(instance, 'Icon');

export default {
  example: figma.code`<SelectField${attrs(
    attr('placeholder', instance.getString('Placeholder')),
    instance.getBoolean('Show Icon') && iconAttr(leadIcon),
    isCompact && 'isCompact',
    hasValue && attr('defaultValue', value),
    'changeCallback={handleChange}'
  )}>
  <option${attrs(attr('value', value))}>${text(value)}</option>
</SelectField>`,
  imports: [`import { SelectField } from 'scorer-ui-kit'`],
  id: 'select-field',
  metadata: { nestable: true, props: { value } },
};
