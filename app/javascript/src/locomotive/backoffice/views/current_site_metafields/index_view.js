import '../shared/form_view';

Locomotive.Views.CurrentSiteMetafields ||= {};

const Cls = (Locomotive.Views.CurrentSiteMetafields.IndexView = class IndexView extends Locomotive.Views.Shared.FormView {
  static initClass() {
  
    this.prototype.el = '.main';
  }
});
Cls.initClass();
