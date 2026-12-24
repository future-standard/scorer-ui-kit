import figma from 'figma';

const { icon } = figma.batch;

export default {
  example: figma.code`<Icon icon='${icon}' />`,
  imports: [`import { Icon } from 'scorer-ui-kit'`],
  id: 'svg-icon',
  metadata: { nestable: true, props: { icon } },
};
