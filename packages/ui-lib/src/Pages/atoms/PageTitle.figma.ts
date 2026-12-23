// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=1322-26336
// source=packages/ui-lib/src/Pages/atoms/PageTitle.tsx
// component=PageTitle
import figma from 'figma';
import { attr, childInstance, element, iconAttr } from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const layout = instance.getEnum('Title Layout', {
  'Title Only': 'title',
  'Subtitle / Title': 'area-top',
  'Title / Subtitle': 'area-bottom',
});

const attributes = [
  attr('title', instance.getString('Title')),
  layout !== 'title' && attr('areaTitle', instance.getString('Subtitle')),
  layout === 'area-bottom' && 'areaTitleBottom',
  iconAttr(childInstance(instance, 'Icon')),
].filter(Boolean) as string[];

export default {
  example: figma.code`${element('PageTitle', ...attributes)}`,
  imports: [`import { PageTitle } from 'scorer-ui-kit'`],
  id: 'page-title',
  metadata: { nestable: true, props: { attributes: attributes.join('\n') } },
};
