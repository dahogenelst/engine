import '../shared/form_view';

Locomotive.Views.Memberships ||= {};

const Cls = (Locomotive.Views.Memberships.EditView = class EditView extends Locomotive.Views.Shared.FormView {
  static initClass() {
  
    this.prototype.el = '.main';
  }
});
Cls.initClass();
