//= require ../shared/form_view

(function() {
  Locomotive.Views.Registrations ||= {};

  const Cls = (Locomotive.Views.Registrations.NewView = class NewView extends Locomotive.Views.Shared.FormView {
    static initClass() {
    
      this.prototype.el = '.public-box';
    }
  });
  Cls.initClass();
})();
