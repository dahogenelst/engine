(function() {
  Locomotive.Views.Shared ||= {};

  const Cls = (Locomotive.Views.Shared.BulkDeleteView = class BulkDeleteView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.main';
    
      this.prototype.events = {
        'change .list-main-checkbox': 'tickOrUntickAll',
        'change .item input[type=checkbox]': 'tickOrUntick'
      };
    }

    tickOrUntickAll(event) {
      this.$('.item input[type=checkbox]').prop('checked', event.target.checked);
      return this.refreshBulkDestroyFormState();
    }

    tickOrUntick(event) {
      this.$('.list-main-checkbox').prop('checked', false);
      return this.refreshBulkDestroyFormState();
    }

    refreshBulkDestroyFormState() {
      const ids = [];
      this.$('.item input[type=checkbox]:checked').each(function() { return ids.push($(this).val()); });
      this.$('.bulk-destroy-action input[name=ids]').val(ids.join(','));

      if (this.$('.item input[type=checkbox]:checked').length > 0) {
        return this.$('.bulk-destroy-action').removeClass('hidden');
      } else {
        return this.$('.bulk-destroy-action').addClass('hidden');
      }
    }
  });
  Cls.initClass();
})();
