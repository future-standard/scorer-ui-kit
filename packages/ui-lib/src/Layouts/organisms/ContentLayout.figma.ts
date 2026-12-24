// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=161-13607
// source=packages/ui-lib/src/Layouts/organisms/ContentLayout.tsx
// component=ContentLayout
import figma from 'figma';
import { childInstance, isInstance, published } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const layout = instance.getEnum('Padding', {
  Default: 'default',
  Dashboard: 'dashboard',
  Full: 'fullscreen',
  Legacy: 'default',
  'Split Example': 'fullscreen',
});
const showUtilityHeader = instance.getBoolean('Show Utility Header');
const isDefault = instance.getPropertyValue('Padding') === 'Default';

const header = isDefault ? childInstance(instance, 'Layout/Header') : undefined;
const utilityHeader =
  showUtilityHeader && (!header || header.getBoolean('Show Utility Header'))
    ? childInstance(header ?? instance, 'Utility Header')
    : undefined;
const utilityOptions = published(utilityHeader, 'options');
const pageHeader = header && childInstance(header, 'Page Header');
const tabs = header?.getBoolean('Show Tabs') ? childInstance(header, 'Tabs (Basic)') : undefined;

const content = isDefault ? instance.getInstanceSwap('Content') : undefined;
const children = isInstance(content) ? content.executeTemplate().example : '{/* content */}';

const headerContent =
  utilityOptions || pageHeader || tabs
    ? figma.code`
  HeaderContent={{
${utilityOptions ? `UtilityHeaderOptions: {\n${utilityOptions},\n},\n` : ''}${
  pageHeader ? figma.code`PageHeaderArea: (${pageHeader.executeTemplate().example}),\n` : ''
}${tabs ? figma.code`TabsElementArea: (${tabs.executeTemplate().example}),\n` : ''}  }}`
    : '';

export default {
  example: figma.code`<ContentLayout
  layout='${layout}'${headerContent}
>
  ${children}
</ContentLayout>`,
  imports: [`import { ContentLayout } from 'scorer-ui-kit'`],
  id: 'content-layout',
  metadata: { nestable: true },
};
