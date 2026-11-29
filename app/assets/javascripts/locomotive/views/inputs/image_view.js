(function() {
  Locomotive.Views.Inputs ||= {};

  const Cls = (Locomotive.Views.Inputs.ImageView = class ImageView extends Backbone.View {
    static initClass() {
    
      this.prototype.events = {
        'click *[data-action=delete]':  'mark_file_as_deleted',
        'click *[data-action=undo]':    'undo',
        'click a.file-browse':          'open_content_assets_drawer'
      };
    }

    initialize() {
      _.bindAll(this, 'change_file');
      return this.pubsub_token = PubSub.subscribe('file_picker.select', this.change_file);
    }

    render() {
      this.$spinner = this.$('.file-wrapper .spinner');

      this.urls = {
        default:  this.$('.file-wrapper').data('default-url'),
        current:  this.$('.file-wrapper').data('url')
      };

      this.initial_state  = this.urls.current === '' ? 'no_file' : 'existing_file';
      if (_.isEmpty(this.urls.current)) { this.urls.current   = this.urls.default; }

      this.resize_format  = this.$('.file-wrapper').data('resize');
      return this.no_file_label  = this.$('.file-wrapper').data('no-file-label');
    }

    open_content_assets_drawer(event) {
      event.stopPropagation() & event.preventDefault();

      return window.application_view.drawer_view.open(
        $(event.target).attr('href'),
        Locomotive.Views.ContentAssets.PickerView,
        { parent_view: this });
    }

    mark_file_as_deleted(event) {
      if (this.initial_state === 'existing_file') {
        this.current_filename = this.$('.file-name').html();
        return this.update_ui(false, true, this.urls.default, this.no_file_label);
      }
    }

    undo(event) {
      return this.update_ui(true, false, this.urls.current, this.current_filename || this.no_file_label);
    }

    change_file(msg, data) {
      if (data.parent_view.cid !== this.cid) { return; }

      window.application_view.drawer_view.close();

      const url = window.absolute_url(data.url);

      // update the textfield storing the URL of the image
      this.set_file_url(url);

      this.current_filename ||= this.$('.file-name').html();

      this.$spinner.show() & this.update_filename(data.filename);

      // ask for a cropped/resized version of the image
      return window.resize_image(url, this.resize_format, resized_image => {
        this.update_ui(true, true, resized_image, data.filename);
        return this.$spinner.hide();
      });
    }

    update_ui(with_file, undo_enabled, url, filename) {
      if (!with_file) { this.set_file_url(''); }

      if (undo_enabled) {
        this.$('*[data-action=delete]').hide();
        this.$('*[data-action=undo]').show();
      } else {
        this.$('*[data-action=undo]').hide();
        if (this.initial_state !== 'no_file') { this.$('*[data-action=delete]').show(); }
      }

      this.$('.file-image img').attr('src', url);

      return this.update_filename(filename);
    }

    update_filename(name) {
      if (!_.isEmpty(name)) { return this.$('.file-name').html(name); }
    }

    set_file_url(url) {
      return this.$('.file input[type=text]').val(url);
    }

    remove() {
      super.remove(...arguments);
      if (this.pubsub_token != null) { return PubSub.unsubscribe(this.pubsub_token); }
    }
  });
  Cls.initClass();
})();
