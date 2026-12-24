// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=1324-27356
// source=packages/ui-lib/src/Pages/molecules/PageHeader.tsx
// component=PageHeader
import figma from 'figma';
import {
  attr,
  attrLines,
  childInstance,
  isInstance,
  lines,
  published,
  shownInstances,
} from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const optionals = instance.getBoolean('Show Optionals')
  ? childInstance(instance, 'Page Header/Optionals')
  : undefined;
const tagList = optionals?.getBoolean('Show Tags')
  ? published(childInstance(optionals, 'Tag Lists'), 'headerTags')
  : undefined;
const introductionText = optionals?.getBoolean('Show Description')
  ? attr('introductionText', optionals.getString('Description'))
  : undefined;

const rightArea = instance.getBoolean('Show Buttons')
  ? instance.getInstanceSwap('Right Area')
  : undefined;

const renderRightArea = () => {
  if (!isInstance(rightArea)) return undefined;
  if (childInstance(rightArea, 'Button')) {
    const shows = [1, 2, 3, 4].map((slot) => rightArea.getBoolean(`Show Button ${slot}`));
    const buttons = shownInstances(rightArea, 'Button', shows);
    return lines(buttons.map((button) => button.executeTemplate().example));
  }
  return rightArea.executeTemplate().example;
};
const rightContent = renderRightArea();

const props = attrLines(
  published(childInstance(instance, 'Page Titles'), 'attributes'),
  tagList,
  introductionText
);

export default {
  example: rightContent
    ? figma.code`<PageHeader${props}
  rightContent={
    <>
${rightContent}
    </>
  }
/>`
    : figma.code`<PageHeader${props}
/>`,
  imports: [`import { PageHeader } from 'scorer-ui-kit'`],
  id: 'page-header',
  metadata: { nestable: true },
};
