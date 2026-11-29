// The views, the jQuery plugins and the inline scripts of the layouts still find these libraries
// as globals, as when Sprockets concatenated them: they are imported before everything else.
import jQuery from 'jquery';
import _ from 'underscore';
import Backbone from 'backbone';
import moment from 'moment';
import CodeMirror from 'codemirror';
import NProgress from 'locomotive-vendor/nprogress';
import PubSub from 'locomotive-vendor/subscribe';
import kramed from 'locomotive-vendor/kramed.min';

Object.assign(window, { $: jQuery, jQuery, _, Backbone, moment, CodeMirror, NProgress, PubSub, kramed });
