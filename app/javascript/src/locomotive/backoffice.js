// The back-office: Backbone views on jQuery, Bootstrap 3 and a few jQuery plugins.
import './backoffice/globals';
import 'jquery-ujs';
import 'jquery-ui/ui/widgets/sortable';
import 'bootstrap-sass/assets/javascripts/bootstrap';
import 'codemirror/mode/markdown/markdown';
import 'locomotive-vendor/bootstrap-colorpicker';
import 'locomotive-vendor/bootstrap-datetimepicker.min';
import 'locomotive-vendor/bootstrap-notify';
import 'locomotive-vendor/bootstrap-switch';
import 'locomotive-vendor/bootstrap-tagsinput';
import 'locomotive-vendor/cropper';
import 'locomotive-vendor/select2';
import './rich_text.es6';
import './backoffice/application';

// the utils and the views, in the order of Sprockets' require_tree (a view imports its parent view)
const load = context => context.keys().sort().forEach(context);
load(require.context('./backoffice/utils', true, /\.js$/));
load(require.context('./backoffice/views', true, /\.js$/));
