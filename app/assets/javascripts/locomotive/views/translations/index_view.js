(function() {
  Locomotive.Views.Translations ||= {};

  const Cls = (Locomotive.Views.Translations.IndexView = class IndexView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.main';
    }

    initialize() {
      return this.bulk_delete_view = new Locomotive.Views.Shared.BulkDeleteView();
    }

    render() {
      return this.bulk_delete_view.render();
    }
  });
  Cls.initClass();
})();
