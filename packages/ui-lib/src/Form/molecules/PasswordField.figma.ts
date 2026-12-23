// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=2237-6013
// source=packages/ui-lib/src/Form/molecules/PasswordField.tsx
// component=PasswordField
import figma from 'figma';
import { childInstance, element, published } from '../../../code-connect/helpers';

const input = childInstance(figma.selectedInstance, 'Input');

export default {
  example: figma.code`${element(
    'PasswordField',
    `name='password'`,
    `label='Password'`,
    `fieldState='${published(input, 'fieldState') ?? 'default'}'`,
    published(input, 'content')
  )}`,
  imports: [`import { PasswordField } from 'scorer-ui-kit'`],
  id: 'password-field',
  metadata: { nestable: true },
};
