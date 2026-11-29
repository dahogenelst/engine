(function() {
  Locomotive.Views.ContentEntries ||= {};

  Locomotive.Views.ContentEntries.EditView = class EditView extends Locomotive.Views.Shared.FormView {

    initialize() {
      super.initialize();
      return $('#collapseContentTypes').addClass('in');
    }
  };
})();
