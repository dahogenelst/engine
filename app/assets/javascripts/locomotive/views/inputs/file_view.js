(function() {
  Locomotive.Views.Inputs ||= {};

  const Cls = (Locomotive.Views.Inputs.FileView = class FileView extends Backbone.View {
    static initClass() {
    
      this.prototype.events = {
        'change input[type=file]':  'change_file',
        'click a.choose':           'begin_choose_file',
        'click a.change':           'begin_change_file',
        'click a.content-assets':   'open_content_assets_drawer',
        'click a.cancel':           'cancel_new_file',
        'click a.delete':           'mark_file_as_deleted'
      };
    }

    initialize() {
      _.bindAll(this, 'use_content_asset');

      this.$file          = this.$('input[type=file]');
      this.$remove_file   = this.$('input[type=hidden].remove');
      this.$remote_url    = this.$('input[type=hidden].remote-url');
      this.$current_file  = this.$('.current-file');
      this.$no_file       = this.$('.no-file');
      this.$new_file      = this.$('.new-file');

      this.$choose_btn    = this.$('.buttons > .choose');
      this.$change_btn    = this.$('.buttons > .change');
      this.$cancel_btn    = this.$('.buttons .cancel');
      this.$delete_btn    = this.$('.buttons .delete');

      this.persisted_file = this.$('.row').data('persisted-file');
      this.path           = $(this.el).data('path');

      return this.pubsub_token   = PubSub.subscribe('file_picker.select', this.use_content_asset);
    }

    begin_change_file() { return this.$file.trigger('click'); }
    begin_choose_file() { return this.$file.trigger('click'); }

    open_content_assets_drawer(event) {
      event.stopPropagation() & event.preventDefault();

      $(event.target).closest('.btn-group').removeClass('open');

      return window.application_view.drawer_view.open(
        $(event.target).attr('href'),
        Locomotive.Views.ContentAssets.PickerView,
        { parent_view: this });
    }

    use_content_asset(msg, data) {
      if (data.parent_view.cid !== this.cid) { return; }

      window.application_view.drawer_view.close();

      const url = window.absolute_url(data.url);

      return window.remote_file_to_base64(url, base64 => {
        if (base64) {
          this.update_ui_on_changing_file(data.title);

          // add the filename to the base64 string
          base64 = base64.replace(';base64,', `;${data.filename};base64,`);

          this.$remote_url.val(base64);

          if (data.image) {
            this.$new_file.html(`<img src='${url}' /> ${this.$new_file.html()}`);

            return PubSub.publish('inputs.image_changed', { view: this, url });
          }
        } else {
          return Locomotive.notify('Unable to load the asset', 'error');
        }
      });
    }

    change_file(event) {
      const file = event.target.files ? event.target.files[0] : null;
      const text = (file != null) ? file.name : 'New file';

      this.update_ui_on_changing_file(text);

      if (file.type.match('image.*')) {
        return this.image_to_base_64(file, base64 => {
          this.$new_file.html(`<img src='${base64}' /> ${this.$new_file.html()}`);

          return PubSub.publish('inputs.image_changed', { view: this, url: base64, file });
      });
      }
    }

    update_ui_on_changing_file(text) {
      this.$new_file.html(text);

      // show new file, hide the current one
      this.showEl(this.$new_file) && this.hideEl(this.$current_file) && this.hideEl(this.$no_file);

      // only show the cancel button
      return this.hideEl(this.$change_btn) && this.hideEl(this.$delete_btn) && this.hideEl(this.$choose_btn) && this.showEl(this.$cancel_btn);
    }

    cancel_new_file(event) {
      // hide the new file
      this.hideEl(this.$new_file);

      // reset remote url
      this.$remote_url.val('');

      // reset the file input
      this.$file.wrap('<form>').closest('form').get(0).reset();
      this.$file.unwrap();

      $(this.el).removeClass('mark-as-removed');

      // no more mark file as deleted
      this.$remove_file.val('0');

      // hide the cancel button
      this.hideEl(this.$cancel_btn);

      if (this.persisted_file) {
        // show the current file
        this.showEl(this.$current_file);

        // display the change + delete buttons
        this.showEl(this.$change_btn) && this.showEl(this.$delete_btn);
      } else {
        // show no_file
        this.showEl(this.$no_file);

        // display the choose button
        this.showEl(this.$choose_btn);
      }

      return PubSub.publish('inputs.image_changed', { view: this });
    }

    mark_file_as_deleted(event) {
      // set true (or 1) as value for the remove_<method> hidden field
      this.$remove_file.val('1');

      // add the "mark-as-removed" class to the el
      $(this.el).addClass('mark-as-removed');

      // hide the change / delete buttons, show the cancel button
      this.hideEl(this.$change_btn) && this.hideEl(this.$delete_btn) && this.showEl(this.$cancel_btn);

      return PubSub.publish('inputs.image_removed', { view: this });
    }

    image_to_base_64(file, callback) {
      const reader = new FileReader();
      reader.onload = e => callback(e.target.result);
      return reader.readAsDataURL(file);
    }

    showEl(el) { return el.removeClass('hide'); }
    hideEl(el) { return el.addClass('hide'); }

    need_refresh() { return true; }

    remove() {
      super.remove(...arguments);
      return PubSub.unsubscribe(this.pubsub_token);
    }
  });
  Cls.initClass();
})();
