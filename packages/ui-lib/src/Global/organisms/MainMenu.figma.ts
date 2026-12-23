// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=18-15957
// source=packages/ui-lib/src/Global/organisms/MainMenu.tsx
// component=MainMenu
import figma from 'figma';
import { attr, childInstance, element, iconEntry, quote } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const isOpen = instance.getEnum('State', { Open: true, Closed: false });

const items = [1, 2, 3, 4, 5, 6, 7, 8].flatMap((slot) => {
  const item = instance.getBoolean(`Show Slot ${slot}`)
    ? childInstance(instance, `Menu Slot ${slot}`)
    : undefined;
  if (!item) return [];
  const hasSubmenu = item.getEnum('Expand', { 'No Children': false, Closed: true, Open: true });
  const target = hasSubmenu ? `submenu: [{ title: 'Submenu Item', href: '/' }]` : `href: '/'`;
  return `    { title: ${quote(item.getString('Label'))}, ${iconEntry(childInstance(item, 'Icon'))}, ${target} },`;
});

// "Help & Support" shares its visibility property with the last slot.
const support = instance.getBoolean('Show Slot 8')
  ? childInstance(instance, 'Help & Support')
  : undefined;

export default {
  example: figma.code`${element(
    'MainMenu',
    `content={{\n  items: [\n${items.join('\n')}\n  ],\n}}`,
    support && `supportUrl='/support'`,
    support && attr('supportText', support.getString('Label')),
    isOpen && 'defaultMenuOpen'
  )}`,
  imports: [`import { MainMenu } from 'scorer-ui-kit'`],
  id: 'main-menu',
  metadata: { nestable: true },
};
