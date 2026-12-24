// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=3454-58927
// source=packages/ui-lib/src/Tables/atoms/TableRowThumbnail.tsx
// component=TableRowThumbnail
import figma from 'figma';
import { element } from '../../../code-connect/helpers';

const hasImage = figma.selectedInstance.getEnum('Image', { Default: true, Empty: false });

export default {
  example: figma.code`${element('TableRowThumbnail', hasImage && 'image={imageUrl}')}`,
  imports: [`import { TableRowThumbnail } from 'scorer-ui-kit'`],
  id: 'table-row-thumbnail',
  metadata: { nestable: true },
};
