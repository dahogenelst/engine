//= require ../shared/form_view

(function() {
  Locomotive.Views.Pages ||= {};

  const Cls = (Locomotive.Views.Pages.EditView = class EditView extends Locomotive.Views.Pages.FormView {
    static initClass() {
    
      this.prototype.el = '.main';
    }

    initialize() {
      super.initialize();
      return $('#collapsePages').addClass('in');
    }
  });
  Cls.initClass();
})();
