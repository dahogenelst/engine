import '../shared/form_view';

Locomotive.Views.Memberships ||= {};

const Cls = (Locomotive.Views.Memberships.NewView = class NewView extends Locomotive.Views.Shared.FormView {
  static initClass() {
  
    this.prototype.el = '.main';
  }
});
Cls.initClass();
