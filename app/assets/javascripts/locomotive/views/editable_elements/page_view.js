(function() {
  Locomotive.Views.EditableElements ||= {};

  Locomotive.Views.EditableElements.PageView = class PageView extends Backbone.View {

    initialize() {
      _.bindAll(this, 'refresh_all', 'refresh_text', 'refresh_image', 'refresh_image_on_remove', 'scroll_to_block', 'scroll_to_element');

      // Global event subscriptions
      this.tokens = [
        PubSub.subscribe('editable_elements.block_selected',      this.scroll_to_block),
        PubSub.subscribe('editable_elements.form_group_selected', this.scroll_to_element),
        PubSub.subscribe('inputs.text_changed',                   this.refresh_text,
        PubSub.subscribe('inputs.image_changed',                  this.refresh_image,
        PubSub.subscribe('inputs.image_removed',                  this.refresh_image_on_remove,
        PubSub.subscribe('pages.sorted',                          this.refresh_all))
        )
        )
      ];

      // used to prefix links to inner pages with mounted_on
      this.mounted_on = this.$('meta[name=locomotive-mounted-on]').attr('content');

      // create the highlighter view
      return this.views = [new Locomotive.Views.EditableElements.TextHighLighterView({el: this.$('body'), button_labels: this.options.button_labels})];
    }

    render() {
      // render the highlighter view
      return _.invoke(this.views, 'render');
    }

    scroll_to_block(msg, data) {
      return this._scroll_to(this.$(`span.locomotive-block-anchor[data-element-id=\"${data.name}\"]`));
    }

    scroll_to_element(msg, data) {
      return this._scroll_to(this.$(`span.locomotive-editable-text[data-element-id=\"${data.element_id}\"]`));
    }

    _scroll_to(element) {
      if (element.length === 0) { return false; }
      return this.$('body').animate({ scrollTop: element.offset().top }, 500);
    }

    each_elements(view, callback) {
      const $form_view  = $(view.el).parent();
      const element_id  = $form_view.find('input[name*="[id]"]').val();

      return callback(this.$(`*[data-element-id=${element_id}]`), element_id);
    }

    refresh_all(msg, data) {
      return this.options.parent_view.reload();
    }

    refresh_text(msg, data) {
      return this.each_elements(data.view, $elements => $elements.each(function() { return $(this).html(data.content); }));
    }

    refresh_image_on_remove(msg, data) {
      data.url = $(data.view.el).parent().find('input[name*="[default_source_url]"]').val();
      return this.refresh_image(msg, data);
    }

    refresh_image(msg, data) {
      return this.each_elements(data.view, ($elements, element_id) => {
        if ($elements.length === 0) {
          $elements = this.find_and_reference_images_identified_by_url(data.view.path, element_id);
        }

        if ($elements.length === 0) { return; }

        const resize_format     = data.view.$('.row').data('resize-format');
        const current_image_url = data.view.$('input[name*="[content]"]').val();
        const image_url         = data.url || current_image_url;

        // ask for a cropped/resized version of the image
        return window.resize_image(image_url, resize_format, resized_image => {
          return this.replace_images($elements, resized_image);
        });
      });
    }

    replace_images(images, new_image_url) {
      return images.each(function() {
        if (this.nodeName === 'IMG') {
          return $(this).attr('src', new_image_url);
        } else {
          return $(this).css("background-image", "url('" + new_image_url + "')");
        }
      });
    }

    // retrieve all the images and background images by their editable path
    // and associate the element_id to them
    find_and_reference_images_identified_by_url(path, element_id) {
      return this.$(`*[style*='${path}'],img[src*='${path}']`).attr('data-element-id', element_id);
    }

    remove() {
      super.remove();
      _.each(this.tokens, token => PubSub.unsubscribe(token));
      return _.invoke(this.views, 'remove');
    }
  };
})();
