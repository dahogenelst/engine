//= require ./image_view

(function() {
  Locomotive.Views.Inputs ||= {};

  const Cls = (Locomotive.Views.Inputs.SimpleImageView = class SimpleImageView extends Locomotive.Views.Inputs.ImageView {
    static initClass() {
    
      this.prototype.events = _.extend({}, Locomotive.Views.Inputs.ImageView.prototype.events,
        {'change input[type=file]': 'change_file'});
    }

    render() {
      super.render(...arguments);

      return this.$fields  = {
        file:     this.$('input[type=file]'),
        remove:   this.$('input[type=hidden].remove')
      };
    }

    undo(event) {
      // reset file input
      this.$fields.file.wrap('<form>').parent('form').trigger('reset');
      this.$fields.file.unwrap();

      return super.undo(...arguments);
    }

    change_file(event) {
      const file = event.target.files ? event.target.files[0] : null;

      if ((file == null) || !file.type.match('image.*')) { return; }

      this.current_filename ||= this.$('.file-name').html();

      this.$spinner.show() & this.update_filename(file.name);

      // ask for a cropped/resized version of the image
      return this.image_to_base_64(file, base64 => {
        return window.resize_image(base64, this.resize_format, resized_image => {
          this.update_ui(true, true, resized_image, file.name);
          return this.$spinner.hide();
        });
      });
    }

    update_ui(with_file, undo_enabled, url, filename) {
      const value = with_file ? '0' : '1';
      this.$fields.remove.val(value);

      return super.update_ui(...arguments);
    }

    image_to_base_64(file, callback) {
      const reader = new FileReader();
      reader.onload = e => callback(e.target.result);
      return reader.readAsDataURL(file);
    }
  });
  Cls.initClass();
})();
