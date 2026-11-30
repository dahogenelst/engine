// The screens on Bootstrap 5 and Stimulus (the account screens, the back-office screens moved so far), no jQuery.
import 'bootstrap'; // its data-bs-* API: the dropdowns, the tabs, the collapsed sections of the sidebar, closing a toast
import { Application } from '@hotwired/stimulus';

import ActivityFeedController from './ui/controllers/activity_feed_controller';
import BulkSelectController from './ui/controllers/bulk_select_controller';
import ContentAssetsController from './ui/controllers/content_assets_controller';
import DrawerController from './ui/controllers/drawer_controller';
import DropzoneController from './ui/controllers/dropzone_controller';
import EditableElementsController from './ui/controllers/editable_elements_controller';
import EditImageController from './ui/controllers/edit_image_controller';
import ApiKeyController from './ui/controllers/api_key_controller';
import ArrayInputController from './ui/controllers/array_input_controller';
import AssetPickerController from './ui/controllers/asset_picker_controller';
import FileInputController from './ui/controllers/file_input_controller';
import FormController from './ui/controllers/form_controller';
import ImageInputController from './ui/controllers/image_input_controller';
import LiveEditingController from './ui/controllers/live_editing_controller';
import PageTreeController from './ui/controllers/page_tree_controller';
import SelectOptionsController from './ui/controllers/select_options_controller';
import SidebarController from './ui/controllers/sidebar_controller';
import SiteSettingsController from './ui/controllers/site_settings_controller';
import SortableListController from './ui/controllers/sortable_list_controller';
import ToastController from './ui/controllers/toast_controller';

const application = Application.start();
application.register('activity-feed', ActivityFeedController);
application.register('api-key', ApiKeyController);
application.register('array-input', ArrayInputController);
application.register('asset-picker', AssetPickerController);
application.register('bulk-select', BulkSelectController);
application.register('content-assets', ContentAssetsController);
application.register('drawer', DrawerController);
application.register('dropzone', DropzoneController);
application.register('edit-image', EditImageController);
application.register('editable-elements', EditableElementsController);
application.register('file-input', FileInputController);
application.register('form', FormController);
application.register('image-input', ImageInputController);
application.register('live-editing', LiveEditingController);
application.register('page-tree', PageTreeController);
application.register('select-options', SelectOptionsController);
application.register('sidebar', SidebarController);
application.register('site-settings', SiteSettingsController);
application.register('sortable-list', SortableListController);
application.register('toast', ToastController);

// data-confirm on a link or a button asks first, as jquery-ujs did; data-safe-confirm ({ question, answer }) asks
// to type the answer (the name of the site to delete)
document.addEventListener('click', event => {
  const element = event.target.closest('[data-confirm], [data-safe-confirm]');
  if (!element) return;

  const safe = element.dataset.safeConfirm && JSON.parse(element.dataset.safeConfirm);
  const yes  = safe ? prompt(safe.question) === safe.answer : confirm(element.dataset.confirm);
  if (!yes) {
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
