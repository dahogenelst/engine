(function() {
  Locomotive.Views.ContentAssets ||= {};

  const Cls = (Locomotive.Views.ContentAssets.EditImageView = class EditImageView extends Backbone.View {
    static initClass() {
    
      this.prototype.events = {
        'click .apply-btn':     'apply',
        'click .resize-btn':    'toggle_resize_modal',
        'click .crop-btn':      'enable_crop'
      };
    }

    initialize() {
      _.bindAll(this, 'change_size', 'apply_resizing', 'cancel_resizing', 'update_cropper_label');
      return super.initialize(...arguments);
    }

    render() {
      this.filename   = this.$('.image-container').data('filename');
      this.width      = parseInt(this.$('.image-container').data('width'));
      this.height     = parseInt(this.$('.image-container').data('height'));
      this.ratio      = this.width / this.height;

      this.create_cropper();
      return this.create_resize_popover();
    }

    create_cropper() {
      this.$cropper         = this.$('.image-container > img');
      this.cropper_enabled  = false;

      this.set_cropper_height();
      return this.$cropper.cropper({
        autoCrop: false,
        done: this.update_cropper_label
      });
    }

    create_resize_popover() {
      this.$link    = this.$('.resize-btn');
      this.$content = this.$('.resize-form').show();

      this.$content.find('input').on('keyup', this.change_size);
      this.$content.find('.apply-resizing-btn').on('click', this.apply_resizing);
      this.$content.find('.cancel-resizing-btn').on('click', this.cancel_resizing);

      const container = $('.drawer').length > 0 ? '.drawer' : '.main';

      this.$link.popover({
        container,
        placement:  'left',
        content:    this.$content,
        html:       true,
        sanitize:   false,
        template:   '<div class="popover" role="tooltip"><div class="arrow"></div><form><div class="popover-content"></div></form></div>'
      });
      return this.$link.data('bs.popover').setContent();
    }

    enable_crop(event) {
      this.cropper_enabled = true;
      this.$cropper.cropper('clear');
      return this.$cropper.cropper('setDragMode', 'crop');
    }

    toggle_resize_modal(event) {
      const state = this.resize_modal_opened ? 'hide' : 'show';
      this.$link.popover(state);
      return this.resize_modal_opened = !this.resize_modal_opened;
    }

    change_size(event) {
      let _value;
      const $input  = $(event.target);
      const value   = parseInt($input.val().replace(/\D+/, ''));

      if (_.isNaN(value)) { return; }

      // make sure the value is an integer
      $input.val(value);

      if ($input.attr('name') === 'image_resize_form[width]') {
        _value = Math.round(value / this.ratio);
        return this._resize_input_el('height').val(_value);
      } else {
        _value = Math.round(value * this.ratio);
        return this._resize_input_el('width').val(_value);
      }
    }

    apply_resizing(event) {
      event.stopPropagation() & event.preventDefault();

      const width   = parseInt(this._resize_input_el('width').val());
      const height  = parseInt(this._resize_input_el('height').val());

      if (_.isNaN(width) || _.isNaN(height)) { return; }

      const $btn = $(event.target).button('loading');

      return this.resize_image(this.$cropper.attr('src'), width, height)
        .then(src => {
          this.width  = width;
          this.height = height;
          this.cropper_enabled = true;
          this.$cropper.cropper('replace', src);
          this.set_cropper_height();
          $btn.button('reset');
          return this.toggle_resize_modal();
      });
    }

    cancel_resizing(event) {
      event.stopPropagation() & event.preventDefault();
      return this.toggle_resize_modal();
    }

    apply(event) {
      event.stopPropagation() & event.preventDefault();

      if (!this.cropper_enabled) { return; }

      const $link     = $(event.target).closest('.apply-btn');
      const image_url = this.$cropper.cropper('getDataURL') || this.$cropper.attr('src');

      return fetch(image_url).then(response => response.blob()).then(blob => {
        const form_data = new FormData();
        form_data.append('xhr', true);
        form_data.append('content_asset[source]', blob, this.filename);

        return $.ajax({
          url:          $link.data('url'),
          type:         'POST',
          data:         form_data,
          processData:  false,
          contentType:  false,
          success: data => {
            if (this.options.on_apply_callback != null) { this.options.on_apply_callback(data); }
            return this.options.drawer.close();
          }
        });
      });
    }

    // in one step: the 'high' smoothing of the browser does what halving it step by step did
    resize_image(src, width, height) {
      return new Promise(function(resolve) {
        const image = new Image();
        image.crossOrigin = 'anonymous'; // keeps the canvas readable
        image.onload = function() {
          const canvas = document.createElement('canvas');
          canvas.width  = width;
          canvas.height = height;
          const context = canvas.getContext('2d');
          context.imageSmoothingQuality = 'high';
          context.drawImage(image, 0, 0, width, height);
          return resolve(canvas.toDataURL('image/png'));
        };
        return image.src = src;
      });
    }

    set_cropper_height() {
      const container_height = this.$('.edit-assets-container').height();

      if (this.height < 150) {
        return this.$('.image-container').css('max-height', this.height * 2);
      } else if (this.height < container_height) {
        return this.$('.image-container').css('max-height', this.height);
      } else {
        return this.$('.image-container').css('max-height', 'inherit');
      }
    }

    update_cropper_label(data) {
      const $dragger  = this.$('.cropper-dragger');
      const width     = Math.round(data.width);
      const height    = Math.round(data.height);

      let $label = $dragger.find('> .cropper-label');

      if ($label.length === 0) {
        $label = $dragger.append('<span class="cropper-label"><span>').find('> .cropper-label');
      }

      return $label.html(`${width} x ${height}`);
    }

    _resize_input_el(property) {
      const name = `image_resize_form[${property}]`;
      return this.$content.find(`input[name=\"${name}\"]`);
    }

    remove() {
      console.log('[EditView] remove');
      this.$cropper.cropper('destroy');
      this.$link.popover('destroy');
      return super.remove(...arguments);
    }
  });
  Cls.initClass();
})();
