(function() {
  Locomotive.Views.Shared ||= {};

  const Cls = (Locomotive.Views.Shared.ListItemView = class ListItemView extends Backbone.View {
    static initClass() {
    
      this.prototype.tagName = 'li';
    
      this.prototype.events =
        {'click a.remove': 'remove_item'};
    }

    template() {}
      // please overide template

    render() {
      $(this.el).html(this.template()(this.model.toJSON()));

      return this;
    }

    remove_item(event) {
      event.stopPropagation() & event.preventDefault();

      if (confirm($(event.target).closest('a').data('confirm'))) {
        return this.model.destroy();
      }
    }
  });
  Cls.initClass();
})();
