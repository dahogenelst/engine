(function() {
  Locomotive.Views.ContentEntryImports ||= {};

  const Cls = (Locomotive.Views.ContentEntryImports.NewView = class NewView extends Locomotive.Views.Shared.FormView {
    static initClass() {
    
      this.prototype.el = '.main';
    }

    initialize() {
      super.initialize();
      return $('#collapseContentTypes').addClass('in');
    }

    render() {
      return super.render();
    }
  });
  Cls.initClass();
})();
