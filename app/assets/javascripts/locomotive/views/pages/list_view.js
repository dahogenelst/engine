(function() {
  Locomotive.Views.Pages ||= {};

  const Cls = (Locomotive.Views.Pages.ListView = class ListView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.pages-tree';
    }

    initialize() {
      super.initialize();
      if ($('body').hasClass('pages')) {
        return $('#collapsePages').addClass('in');
      }
    }

    render() {
      this.make_sortable();

      return this;
    }

    make_sortable() {
      const self = this;

      return this.$('ul').sortable({
        items:        '> li.page',
        handle:       '.draggable',
        axis:         'y',
        placeholder:  'sortable-placeholder',
        cursor:       'move',
        update(event, ui)  {
          return self.call_sort($(this));
        },
        stop(event, ui) {
          if ($(this).hasClass('root')) {
            const position = ui.item.index();
            if ((position === 0) || (position >= ($(this).find('> li').length - 2))) { return $(this).sortable('cancel'); }
          }
        }
      });
    }

    call_sort(folder) {
      return $.rails.ajax({
        url:        folder.data('url'),
        type:       'post',
        dataType:   'json',
        data: {
          children: (_.map(folder.sortable('toArray'), el => el.replace('node-', ''))),
          _method:  'put'
        },
        success:    this.on_successful_sort,
        error:      this.on_failed_sort
      });
    }

    on_successful_sort(data, status, xhr) {
      Locomotive.notify(decodeURIComponent(JSON.parse(xhr.getResponseHeader('X-Message'))), 'success');

      // maybe some components depends on it (ex: refreshing a menu if live editing is on)
      return PubSub.publish('pages.sorted');
    }

    on_failed_sort(data, status, xhr) {
      return Locomotive.notify(decodeURIComponent(JSON.parse(xhr.getResponseHeader('X-Message'))), 'error');
    }
  });
  Cls.initClass();
})();
