// The account screens (sign in, sign up, passwords, my account, sites): Bootstrap 5 and Stimulus, no jQuery.
import 'bootstrap'; // its data-bs-* API: the dropdown of the navigation, the tabs, closing a toast
import { Application } from '@hotwired/stimulus';

import ApiKeyController from './account/controllers/api_key_controller';
import FormController from './account/controllers/form_controller';
import ImageInputController from './account/controllers/image_input_controller';
import ToastController from './account/controllers/toast_controller';

const application = Application.start();
application.register('api-key', ApiKeyController);
application.register('form', FormController);
application.register('image-input', ImageInputController);
application.register('toast', ToastController);
