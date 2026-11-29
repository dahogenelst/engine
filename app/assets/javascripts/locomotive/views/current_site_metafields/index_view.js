//= require ../shared/form_view

(function() {
  Locomotive.Views.CurrentSiteMetafields ||= {};

  const Cls = (Locomotive.Views.CurrentSiteMetafields.IndexView = class IndexView extends Locomotive.Views.Shared.FormView {
    static initClass() {
    
      this.prototype.el = '.main';
    }
  });
  Cls.initClass();
})();
