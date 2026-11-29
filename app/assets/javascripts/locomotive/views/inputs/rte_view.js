(function() {
  Locomotive.Views.Inputs ||= {};

  // The rich text input: the editor itself (Tiptap) is in the rich_text bundle (LocomotiveRichText)
  const Cls = (Locomotive.Views.Inputs.RteView = class RteView extends Backbone.View {
    static initClass() {
    
      this.prototype.events = {
        'click .rte-toolbar a[data-command]': 'run_command',
        'click .rte-toolbar a.style':         'open_dialog',
        'click .rte-toolbar a.edit-table':    'open_dialog',
        'click .rte-toolbar a.source':        'toggle_source',
        'click .rte-source-notice a':         'toggle_source',
        'click .rte-toolbar a.expand':        'expand',
        'dblclick .rte-content':  'edit_link',
        'change textarea':        'on_content_change', // after the source is cleaned (rich_text)
        'highlight textarea':     'highlight'
      };
    }

    initialize() {
      _.bindAll(this, 'on_content_change', 'on_selection', 'resize');

      this.tokens = [
        PubSub.subscribe('application_view.resize', this.resize)
      ];

      const $textarea = this.$('textarea');

      return this.rte = LocomotiveRichText.create($textarea[0], {
        inline:       $textarea.data('inline'),
        onChange:     this.on_content_change,
        onSelection:  this.on_selection
      }
      );
    }

    render() {
      this.$counter = $(`<div class='rte-counter'>${this.rte.text().length}</div>`).insertAfter(this.$('> .form-wrapper'));
      this.$('.rte-source-notice').toggle(this.rte.source);

      this.views = (() => {
        const result = [];
        for (var klass of ['LinkView', 'FileView', 'ImageView', 'TableView']) {
          var view = new (Locomotive.Views.Inputs.Rte[klass])({el: this.el, rte: this.rte});
          view.render();
          result.push(view);
        }
        return result;
      })();

      return this.on_selection();
    }

    run_command(event) {
      event.preventDefault();
      const $link = $(event.target).closest('a');
      this.rte.run($link.data('command'), $link.data('value'));
      return $link.closest('.popover').prev('a').popover('hide');
    }

    // the block types and the table commands
    open_dialog(event) {
      event.stopPropagation() & event.preventDefault();
      const $button = $(event.target).closest('a');

      if (!$button.data('bs.popover')) {
        $button.popover({
          placement:  'bottom',
          content:    $button.next('.dialog-content').html(),
          html:       true,
          sanitize:   false,
          trigger:    'manual',
          title:      undefined
        });
      }

      return $button.popover('toggle');
    }

    toggle_source(event) {
      event.preventDefault();
      this.rte.toggleSource();
      this.$('.rte-source-notice').hide();
      this.on_selection();
      return this.resize();
    }

    edit_link() {
      if (this.rte.isActive('link')) { return this.$('.rte-toolbar a.link').click(); }
    }

    expand(event) {
      event.stopPropagation() & event.preventDefault();

      $(this.el).parents('.simple_form').toggleClass('rte-expanded');
      $(this.el).parents('.inputs').toggleClass('expanded');
      $(this.el).toggleClass('expanded');

      this.$('.rte-toolbar a.style').popover('hide');

      return this.resize();
    }

    on_content_change() {
      if (this.$counter != null) {
        this.$counter.html(this.rte.text().length);
      }

      return PubSub.publish('inputs.text_changed', {
        view:     this,
        content:  this.$('textarea').val()
      }
      );
    }

    // the state of the toolbar follows the selection
    on_selection() {
      this.$('.rte-toolbar a[data-command]').each((_, link) => {
        return $(link).toggleClass('rte-command-active', this.rte.isActive($(link).data('command'), $(link).data('value')));
      });
      this.$('.rte-toolbar').toggleClass('rte-source', this.rte.source);
      this.$('.rte-toolbar a.edit-table').toggle(this.rte.isActive('table'));
      return this.$('.rte-toolbar a.table').toggle(!this.rte.isActive('table'));
    }

    highlight(event) {
      return this.rte.focus();
    }

    resize() {
      const $content  = this.$('.form-wrapper .rte-content');
      const $textarea = this.$('.form-wrapper textarea');
      const $inputs   = $(this.el).parents('.inputs');
      const $wrapper  = this.$('.form-wrapper');

      if ($inputs.hasClass('expanded')) {
        return (() => {
          const result = [];
          for (var $target of [$content, $textarea]) {
            var delta_height        = $wrapper.outerHeight() - $target.outerHeight();
            var wrapper_max_height  = $(this.el).height() - (($wrapper.outerHeight() - $wrapper.height()) + parseInt($wrapper.css('margin-top')) + parseInt($(this.el).css('padding-bottom')));
            var height              = wrapper_max_height - delta_height;

            if ($target.data('height') == null) { $target.data('height', $target.css('min-height')); }
            result.push($target.css('min-height', height));
          }
          return result;
        })();
      } else {
        return [$content, $textarea].map(($el) =>
          $el.css('min-height', $el.data('height')));
      }
    }

    remove() {
      _.invoke(this.views, 'remove');
      _.each(this.tokens, token => PubSub.unsubscribe(token));
      this.$('.rte-toolbar a.style, .rte-toolbar a.edit-table').popover('destroy');
      this.rte.destroy();

      return super.remove();
    }
  });
  Cls.initClass();
})();
