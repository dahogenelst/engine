(function() {
  Locomotive.Views.Shared ||= {};

  Locomotive.Views.Shared.ListView = class ListView extends Backbone.View {

    initialize() {
      return this.sort_url = $(this.el).data('sort-url');
    }

    render() {
      if (this.sort_url != null) { return this.make_sortable(); }
    }

    make_sortable() {
      const self = this;

      return $(this.el).sortable({
        items:        '> .item',
        handle:       '.draggable',
        axis:         'y',
        placeholder:  'sortable-placeholder',
        cursor:       'move',
        start(e, ui) {
          return ui.placeholder.html('<div class="inner">&nbsp;</div>');
        },
        update(event, ui)  {
          return self.call_sort(ui);
        }
      });
    }

    call_sort() {
      return $.rails.ajax({
        url:        this.sort_url,
        type:       'post',
        dataType:   'json',
        data: {
          entries:  _.map($(this.el).find('> .item'), el => $(el).data('id')),
          _method:  'put'
        },
        success:    this.on_successful_sort,
        error:      this.on_failed_sort
      });
    }

    on_successful_sort(data, status, xhr) {
      const message = xhr.getResponseHeader('X-Message');
      return Locomotive.notify(decodeURIComponent(JSON.parse(message)), 'success');
    }

    on_failed_sort(data, status, xhr) {
      const message = _.isObject(xhr) ? JSON.parse(xhr.getResponseHeader('X-Message')) : xhr;
      return Locomotive.notify(decodeURIComponent(message), 'danger');
    }
  };
})();
