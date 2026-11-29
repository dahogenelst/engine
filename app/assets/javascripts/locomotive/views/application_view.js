//= require ./simple_view

(function() {
  const Cls = (Locomotive.Views.ApplicationView = class ApplicationView extends Locomotive.Views.SimpleView {
    static initClass() {
    
      this.prototype.el = 'body';
    
      this.prototype.events =
        {'click .navigation-app .navigation-trigger': 'toggle_sidebar'};
    }

    initialize() {
      _.bindAll(this, 'toggle_sidebar');

      this.header_view  = new Locomotive.Views.Shared.HeaderView();
      this.sidebar_view = new Locomotive.Views.Shared.SidebarView();
      this.drawer_view  = new Locomotive.Views.Shared.DrawerView();

      this.tokens = [PubSub.subscribe('sidebar.close', this.toggle_sidebar)];

      return window.unsaved_content = false;
    }

    render() {
      super.render(...arguments);

      this.sidebar_view.render();
      this.drawer_view.render();

      this.set_max_height();

      this.automatic_max_height();

      return this.register_warning_if_unsaved_content();
    }

    toggle_sidebar(event) {
      return this.sidebar_view.toggle_sidebar();
    }

    automatic_max_height() {
      return $(window).on('resize', () => {
        const height = this.set_max_height();
        return PubSub.publish('application_view.resize', {height});
      });
    }

    set_max_height() {
      const max_height  = $(window).height();
      const height      = max_height - this.header_view.height();

      this.$('> .wrapper').height(height);

      return height;
    }

    register_warning_if_unsaved_content() {
      return $(window).on('beforeunload', function() {
        if (window.unsaved_content) {
          return $('meta[name=unsaved-content-warning]').attr('content');
        }
      });
    }

    remove() {
      super.remove();
      return _.each(this.tokens, token => PubSub.unsubscribe(token));
    }
  });
  Cls.initClass();
})();
