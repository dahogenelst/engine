//= require ../shared/form_view

(function() {
  Locomotive.Views.Accounts ||= {};

  const Cls = (Locomotive.Views.Accounts.NewView = class NewView extends Locomotive.Views.Shared.FormView {
    static initClass() {
    
      this.prototype.el = '.main';
    }
  });
  Cls.initClass();
})();
