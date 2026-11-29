//= require ../shared/form_view

(function() {
  Locomotive.Views.PublicSubmissionAccounts ||= {};

  const Cls = (Locomotive.Views.PublicSubmissionAccounts.EditView = class EditView extends Locomotive.Views.Shared.FormView {
    static initClass() {
    
      this.prototype.el = '.main';
    }
  });
  Cls.initClass();
})();
