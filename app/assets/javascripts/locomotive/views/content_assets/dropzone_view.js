(function() {
  Locomotive.Views.ContentAssets ||= {};

  const Cls = (Locomotive.Views.ContentAssets.DropzoneView = class DropzoneView extends Backbone.View {
    static initClass() {
    
      this.prototype.events = {
        'click a.upload':           'open_file_browser',
        'dragover':                 'hover',
        'dragleave':                'unhover',
        'dragenter':                '_stop_event',
        'drop':                     'drop_files',
        'change input[type=file]':  'drop_files'
      };
    }

    render() {
      // console.log '[DropzoneView] rendering'
      return super.render(...arguments);
    }

    hover(event) { this._stop_event(event); return $(this.el).addClass('hovered'); }
    unhover(event) { this._stop_event(event); return $(this.el).removeClass('hovered'); }

    show_progress(value) {
      return this.$('.progress').removeClass('hide').find('> .progress-bar').width(`${value}%`);
    }

    reset_progress() {
      return setTimeout(() => {
        return this.$('.progress').addClass('hide').find('> .progress-bar').width('0%');
      }
      , 400);
    }

    open_file_browser(event) {
      // console.log '[DropzoneView] open_file_browser'
      this._stop_event(event);

      return this.$('form input[type=file]').trigger('click');
    }

    drop_files(event) {
      // console.log '[DropzoneView] drop_files'
      this._stop_event(event) & this.unhover(event);

      const form_data = new FormData();

      _.each(event.target.files || event.originalEvent.dataTransfer.files, (file, i) => form_data.append("content_assets[][source]", file));

      return this.upload_files(form_data);
    }

    upload_files(data) {
      return $.ajax(this._ajax_options(data))
      .always(() => {
        return this.reset_progress();
    }).fail(() => {
        return this.$('.instructions').effect('shake');
      }).done(() => {
        console.log('uploaded');
        return this._refresh();
      });
    }

    _refresh() {
      const $link = this.$('a.refresh');
      if ($link.data('remote')) {
        return $link.trigger('click');
      } else {
        return $link[0].click();
      }
    }

    _ajax_options(data) {
      return {
        url:          $(this.el).data('url'),
        type:         'POST',
        xhr:          () => this._build_xhr(),
        data,
        dataType:     'json',
        cache:        false,
        contentType:  false,
        processData:  false
      };
    }

    _build_xhr() {
      return _.tap($.ajaxSettings.xhr(), xhr => {
        if (xhr.upload) {
          return xhr.upload.addEventListener('progress', progress => {
            return this.show_progress(~~((progress.loaded / progress.total) * 100));
          });
        }
      });
    }

    _stop_event(event) {
      event.stopPropagation() & event.preventDefault();
      return true;
    }
  });
  Cls.initClass();
})();
