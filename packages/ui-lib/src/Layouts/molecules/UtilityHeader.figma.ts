// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=1322-26304
// source=packages/ui-lib/src/Layouts/molecules/UtilityHeader.tsx
// component=UtilityHeader
import figma from 'figma';
import { childInstance, element, listAttr, quote } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const breadcrumbs = instance.getBoolean('Show Breadcrumbs')
  ? childInstance(instance, 'Breadcrumbs')
  : undefined;
const crumbs = breadcrumbs
  ? ['One', 'Two', 'Three', 'Four', 'Five']
      .filter((item) => item === 'One' || breadcrumbs.getBoolean(`Show Item ${item}`))
      .map((item) => `{ text: ${quote(breadcrumbs.getString(`Item ${item}`))}, href: '/' }`)
  : [];

const attributes = [
  instance.getBoolean('Show Back') && `back={{ show: true, link: '/' }}`,
  crumbs.length > 0 && 'showBreadcrumbs',
  crumbs.length > 0 && 'showHomeIcon',
  crumbs.length > 0 && listAttr('breadcrumbs', crumbs),
  instance.getBoolean('Show Additional') && 'share={{ show: true }}',
].filter(Boolean) as string[];

export default {
  example: figma.code`${element('UtilityHeader', ...attributes)}`,
  imports: [`import { UtilityHeader } from 'scorer-ui-kit'`],
  id: 'utility-header',
  metadata: {
    nestable: true,
    props: {
      options: attributes
        .map((attribute) =>
          attribute.includes('=')
            ? attribute.replace(/^(\w+)=\{([\s\S]*)\}$/, '$1: $2')
            : `${attribute}: true`
        )
        .join(',\n'),
    },
  },
};
