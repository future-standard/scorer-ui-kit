// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=187-21244
// source=packages/ui-lib/src/Misc/molecules/TagList.tsx
// component=TagList
import figma from 'figma';
import {
  childInstance,
  element,
  iconEntry,
  instancesNamed,
  listAttr,
  quote,
} from '../../../code-connect/helpers';

const instance = figma.selectedInstance;

const tagSize = instance.getEnum('Size', { Compact: 'compact', Default: 'default' });
const noBorder = instance.getEnum('Type', { Inline: true, Default: false, 'Empty State': false });

const tags = instancesNamed(instance, 'Tags').map(
  (tag) => `${iconEntry(childInstance(tag, 'Icon'))}, label: ${quote(tag.getString('Label'))}`
);
const style = `tagSize: '${tagSize}'${noBorder ? ', noBorder: true' : ''}`;

export default {
  example: figma.code`${element(
    'TagList',
    listAttr(
      'tagsConfig',
      tags.map((tag) => `{ ${tag}, ${style} }`)
    )
  )}`,
  imports: [`import { TagList } from 'scorer-ui-kit'`],
  id: 'tag-list',
  metadata: {
    nestable: true,
    props: {
      headerTags: listAttr(
        'tagList',
        tags.map((tag) => `{ ${tag} }`)
      ),
    },
  },
};
