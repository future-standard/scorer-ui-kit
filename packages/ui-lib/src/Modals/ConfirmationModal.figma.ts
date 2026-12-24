// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=0-2211
// source=packages/ui-lib/src/Modals/ConfirmationModal.tsx
// component=ConfirmationModal
import figma from 'figma';
import {
  attr,
  attrs,
  childInstance,
  instancesNamed,
  isInstance,
  published,
} from '../../code-connect/helpers';

const instance = figma.selectedInstance;

const content = instance.getInstanceSwap('Inner Content');
const message = isInstance(content)
  ? content.findLayers((layer) => layer.type === 'TEXT')[0]
  : undefined;

const lowerSection = childInstance(instance, 'Lower Section');
const [left, right] = lowerSection ? instancesNamed(lowerSection, 'Button') : [];

const modal = attrs(
  instance.getBoolean('Show Title') && attr('title', instance.getString('Title')),
  (message?.type === 'TEXT' && attr('message', message.textContent)) || 'message={message}',
  attr('leftButtonText', published(left, 'label')),
  attr('leftButtonDesign', published(left, 'design')),
  left && 'leftButtonCallback={handleCancel}',
  attr('rightButtonText', published(right, 'label')),
  attr('rightButtonDesign', published(right, 'design')),
  right && 'rightButtonCallback={handleConfirm}'
).replace(/\n/g, '\n    ');

export default {
  example: figma.code`const { createModal } = useModal();

createModal({
  isCloseEnable: ${instance.getBoolean('Show Close') ? 'true' : 'false'},
  customComponent: (
    <ConfirmationModal${modal}/>
  ),
});`,
  imports: [`import { ConfirmationModal, useModal } from 'scorer-ui-kit'`],
  id: 'confirmation-modal',
  metadata: { nestable: true },
};
