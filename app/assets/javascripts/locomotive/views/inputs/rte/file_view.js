//= require ../../content_assets/picker_view

(function() {
  Locomotive.Views.Inputs.Rte ||= {};

  // Inserts a link to a file picked from the assets (ImageView: an image)
  const Cls = (Locomotive.Views.Inputs.Rte.FileView = class FileView extends Backbone.View {
    static initClass() {
    
      this.prototype.button = '.rte-toolbar a.file';
      this.prototype.images = false;
       // the paperclip links to any file, an image too
    }

    initialize() {
      _.bindAll(this, 'show', 'insert_file');

      this.opened       = { picker: false }; // also closed by the picker (content_assets/index_view)
      this.rte          = this.options.rte;
      this.$link        = this.$(this.button);

      return this.pubsub_token = PubSub.subscribe('file_picker.select', this.insert_file);
    }

    render() {
      return this.$link.on('click', this.show);
    }

    show(event) {
      event.preventDefault();
      return this.show_picker();
    }

    insert_file(msg, data) {
      if (data.parent_view.cid !== this.cid) { return; }

      if (this.images) {
        this.rte.image({src: data.url, title: data.title, alt: data.alt});
      } else {
        this.rte.file({url: data.url, title: data.title});
      }

      return this.hide_picker();
    }

    show_picker() {
      if (this.opened.picker === false) {
        window.application_view.drawer_view.open(
          this.$link.data('url'),
          Locomotive.Views.ContentAssets.PickerView,
          { parent_view: this });
        return this.opened.picker = true;
      }
    }

    hide_picker() {
      window.application_view.drawer_view.close();
      return this.opened.picker = false;
    }

    hide_from_picker(stack_size) {
      if (stack_size === 0) {
        return this.opened.picker = false;
      }
    }

    remove() {
      this.$link.off('click', this.show);
      return PubSub.unsubscribe(this.pubsub_token);
    }
  });
  Cls.initClass();
})();
