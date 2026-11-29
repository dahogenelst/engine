(function() {
  Locomotive.Views.Shared ||= {};

  const Cls = (Locomotive.Views.Shared.SidebarView = class SidebarView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = 'body > .sidebar';
    }

    initialize() {
      _.bindAll(this, 'close_sidebar_on_mobile');

      this.pages_view = new Locomotive.Views.Pages.ListView();

      return this.tokens = [
        PubSub.subscribe('application_view.resize', this.close_sidebar_on_mobile)
      ];
    }

    render() {
      this.pages_view.render();
      this.collapse_in_sections();
      this.close_sidebar_on_mobile();
      return this.highlight_active_section();
    }

    highlight_active_section() {
      let section;
      if (section = $(this.el).data('current-section')) {
        return this.$(`.sidebar-link.${section}`).addClass('is-active');
      }
    }

    toggle_sidebar(event) {
      if (this.is_sidebar_open()) { return this.close_sidebar(); } else { return this.show_sidebar(); }
    }

    is_sidebar_open() {
      return $('body').hasClass('sidebar-open');
    }

    show_sidebar() {
      return $('body').removeClass('sidebar-closed').addClass('sidebar-open');
    }

    close_sidebar() {
      return $('body').removeClass('sidebar-open').addClass('sidebar-closed');
    }

    close_sidebar_on_mobile() {
      if (this.is_sidebar_open() && ($(window).width() < 992)) {
        return this.close_sidebar();
      }
    }

    collapse_in_sections() {
      return this.$('a[data-toggle="collapse"].is-active').each(function() {
        const target_id = $(this).attr('href');
        return $(target_id).collapse('show');
      });
    }
  });
  Cls.initClass();
})();
