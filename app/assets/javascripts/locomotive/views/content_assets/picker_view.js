//= require ./edit_image_view
//= require ./dropzone_view

(function() {
  Locomotive.Views.ContentAssets ||= {};

  const Cls = (Locomotive.Views.ContentAssets.PickerView = class PickerView extends Backbone.View {
    static initClass() {
    
      this.prototype.events = {
        'click a.select': 'select',
        'click a.edit':   'open_edit_drawer'
      };
    
      this.prototype.ajaxified_elements = [
        '.nav-tabs a',
        '.pagination a',
        '.search-bar form',
        '.asset a.remove',
        'a.refresh'
      ];
    }

    render() {
      console.log('[PickerView] rendering');

      this.ajaxify();
      this.enable_dropzone();

      return super.render(...arguments);
    }

    ajaxify() {
      return Array.from(this.ajaxified_elements).map((selector) =>
        $(this.el).on('ajax:success', selector, (event, data, status, xhr) => {
          return this.$('.updatable').html($(data).find('.updatable').html());
        }));
    }

    unajaxify() {
      return Array.from(this.ajaxified_elements).map((selector) =>
        $(this.el).off('ajax:success', selector));
    }

    select(event) {
      console.log('[PickerView] select');

      event.stopPropagation() & event.preventDefault();

      const $link = $(event.target);

      return PubSub.publish('file_picker.select', {
        parent_view:  this.options.parent_view,
        image:        $link.data('image'),
        title:        $link.attr('title'),
        url:          $link.attr('href'),
        filename:     $link.attr('href').split(/[\\/]/).pop()
      }
      );
    }

    open_edit_drawer(event) {
      console.log('[PickerView] open_edit_drawer');
      event.stopPropagation() & event.preventDefault();

      const $link = $(event.target);

      return window.application_view.drawer_view.open($link.attr('href'), Locomotive.Views.ContentAssets.EditImageView);
    }

    enable_dropzone() {
      return this.dropzone = new Locomotive.Views.ContentAssets.DropzoneView({el: this.$('.dropzone')}).render();
    }

    hide_from_drawer(stack_size) {
      console.log('[PickerView] hide_from_drawer');
      // we might need to re-open this view further
      if (this.options.parent_view && this.options.parent_view.hide_from_picker) { return this.options.parent_view.hide_from_picker(stack_size); }
    }

    remove() {
      console.log('[PickerView] remove');

      this.unajaxify();
      this.dropzone.remove();

      return super.remove(...arguments);
    }
  });
  Cls.initClass();
})();
