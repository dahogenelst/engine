(function() {
  Locomotive.Views.ContentEntries ||= {};

  const Cls = (Locomotive.Views.ContentEntries.IndexView = class IndexView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.main';
    }

    initialize() {
      this.list_view = new Locomotive.Views.Shared.ListView({el: this.$('.big-list')});
      this.bulk_delete_view = new Locomotive.Views.Shared.BulkDeleteView();
      return $('#collapseContentTypes').addClass('in');
    }

    render() {
      this.list_view.render();
      return this.bulk_delete_view.render();
    }

    remove() {
      this.list_view.remove();
      this.bulk_delete_view.remove();
      return super.remove();
    }
  });
  Cls.initClass();
})();
