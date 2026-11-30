// The screens on Bootstrap 5 and Stimulus (the account screens, the back-office screens moved so far), no jQuery.
import 'bootstrap'; // its data-bs-* API: the dropdowns, the tabs, the collapsed sections of the sidebar, closing a toast
import { Application } from '@hotwired/stimulus';

import ActivityFeedController from './ui/controllers/activity_feed_controller';
import BulkSelectController from './ui/controllers/bulk_select_controller';
import ContentAssetsController from './ui/controllers/content_assets_controller';
import DrawerController from './ui/controllers/drawer_controller';
import DropzoneController from './ui/controllers/dropzone_controller';
import EditImageController from './ui/controllers/edit_image_controller';
import ApiKeyController from './ui/controllers/api_key_controller';
import FormController from './ui/controllers/form_controller';
import ImageInputController from './ui/controllers/image_input_controller';
import PageTreeController from './ui/controllers/page_tree_controller';
import SidebarController from './ui/controllers/sidebar_controller';
import ToastController from './ui/controllers/toast_controller';

const application = Application.start();
application.register('activity-feed', ActivityFeedController);
application.register('api-key', ApiKeyController);
application.register('bulk-select', BulkSelectController);
application.register('content-assets', ContentAssetsController);
application.register('drawer', DrawerController);
application.register('dropzone', DropzoneController);
application.register('edit-image', EditImageController);
application.register('form', FormController);
application.register('image-input', ImageInputController);
application.register('page-tree', PageTreeController);
application.register('sidebar', SidebarController);
application.register('toast', ToastController);

// data-confirm on a link or a button asks first, as jquery-ujs did
document.addEventListener('click', event => {
  const element = event.target.closest('[data-confirm]');
  if (element && !confirm(element.dataset.confirm)) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);

// data-method on a link sends a form with that method, as jquery-ujs did (once data-confirm said yes)
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-method]:not([data-remote])');
  if (!link || event.defaultPrevented) return;
  event.preventDefault();

  const form  = Object.assign(document.createElement('form'), { method: 'post', action: link.href });
  const token = document.querySelector('meta[name=csrf-token]');
  const field = (name, value) => form.append(Object.assign(document.createElement('input'), { type: 'hidden', name, value }));
  field('_method', link.dataset.method);
  if (token) field(document.querySelector('meta[name=csrf-param]').content, token.content);

  document.body.append(form);
  form.submit();
});
