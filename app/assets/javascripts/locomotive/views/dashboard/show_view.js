(function() {
  Locomotive.Views.Dashboard ||= {};

  const Cls = (Locomotive.Views.Dashboard.ShowView = class ShowView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.main';
    
      this.prototype.infinite_activity_button = 'a[data-behavior~=load-more]';
    
      this.prototype.events = {
        'ajax:beforeSend  a[data-behavior~=load-more]': 'loading_activity_feed',
        'ajax:success     a[data-behavior~=load-more]': 'refresh_activity_feed'
      };
    }

    render() {
      super.render(...arguments);

      // replace the img by the name of the file
      return this.$('.assets img').on('error', function() {
        return $(this).parent().html($(this).attr('alt'));
      });
    }

    loading_activity_feed(event) { return $(event.target).button('loading'); }

    refresh_activity_feed(event, data, status, xhr) {
      let $new_btn;
      const $btn      = $(event.target).button('reset');
      const $last     = this.$('.activity-feed > li:last-child');
      const $response = $(data);

      // add new activity items
      $response.find('.activity-feed > li').appendTo(this.$('.activity-feed'));

      // display or not the load more button
      if (($new_btn = $response.find(this.infinite_activity_button)).length > 0) {
        $btn.replaceWith($new_btn);
      } else {
        this.$(this.infinite_activity_button).hide();
      }

      // scroll to see the new items
      return $(this.el).parent().animate({scrollTop: $last.offset().top + 'px'}, 2000);
    }
  });
  Cls.initClass();
})();
