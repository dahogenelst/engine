//= require ./dropzone_view
//= require ./index_view

(function() {
  Locomotive.Views.ContentAssets ||= {};

  const Cls = (Locomotive.Views.ContentAssets.IndexView = class IndexView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.main';
    
      this.prototype.events = {
        'click .header-row a.upload': 'open_file_browser',
        'click a.edit':               'open_edit_drawer'
      };
    }

    initialize() {
      _.bindAll(this, 'set_sidebar_max_height');
      this.refresh_url = this.$('.content-assets').data('refresh-url');
      return this.dropzone = new Locomotive.Views.ContentAssets.DropzoneView({el: this.$('.dropzone')});
    }

    render() {
      this.dropzone.render();
      this.automatic_sidebar_max_height();
      this.set_sidebar_max_height();
      return super.render(...arguments);
    }

    open_edit_drawer(event) {
      // console.log '[IndexView] open_edit_drawer'
      event.stopPropagation() & event.preventDefault();

      const $link = $(event.target);

      return window.application_view.drawer_view.open(
        $link.attr('href'),
        Locomotive.Views.ContentAssets.EditImageView,
        {
          on_apply_callback: data => {
            return window.location.href = this.refresh_url;
          }
        });
    }

    hide_from_drawer(stack_size) {
      // console.log '[IndexView] hide_from_drawer'
      // we might need to re-open this view further
      if (this.options.parent_view && (stack_size === 0)) {
        return this.options.parent_view.opened.picker = false;
      }
    }

    open_file_browser(event) {
      return this.dropzone.open_file_browser(event);
    }

    automatic_sidebar_max_height() {
      return $(window).on('resize', this.set_sidebar_max_height);
    }

    set_sidebar_max_height() {
      return setTimeout(( () => {
        const main_height = $(this.el).height();
        let max_height  = this.$('.content-assets').height();
        // max_height  = @$('.main-assets').height()
        if (main_height > max_height) { max_height  = main_height; }

        console.log(main_height);

        return $(this.dropzone.el).height(max_height);
      }
      ), 20);
    }

    remove() {
      $(window).off('resize', this.set_sidebar_max_height);
      return this.dropzone.remove();
    }
  });
  Cls.initClass();
})();
