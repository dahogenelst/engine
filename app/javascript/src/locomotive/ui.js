// The screens on Bootstrap 5 and Stimulus (the account screens, the back-office screens moved so far), no jQuery.
import 'bootstrap'; // its data-bs-* API: the dropdowns, the tabs, the collapsed sections of the sidebar, closing a toast
import { Application } from '@hotwired/stimulus';

import ActivityFeedController from './ui/controllers/activity_feed_controller';
import BulkSelectController from './ui/controllers/bulk_select_controller';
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
