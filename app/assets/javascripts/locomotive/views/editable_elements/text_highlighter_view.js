(function() {
  Locomotive.Views.EditableElements ||= {};

  const Cls = (Locomotive.Views.EditableElements.TextHighLighterView = class TextHighLighterView extends Backbone.View {
    static initClass() {
    
      this.prototype.events = {
        'mouseenter .locomotive-editable-text':         'show',
        'mouseleave .locomotive-editable-text':         'hide',
        'mouseenter .locomotive-highlighter-text':      'clear_hiding_timeout',
        'mouseleave .locomotive-highlighter-text':      'hide',
        'click      #locomotive-highlighter-actions a': 'edit'
      };
    }

    initialize() {
      return this.build();
    }

    render() {
      return this.adjust_height();
    }

    edit(event) {
      event.stopPropagation() & event.preventDefault();

      this.hide();

      return PubSub.publish('editable_elements.highlighted_text', {element_id: this.highlighted_element_id});
    }

    build() {
      const actions_html  = '<div id="locomotive-highlighter-actions" class="locomotive-highlighter-text"><a href="#"><i class="locomotive-fa locomotive-fa-pencil"></i>' + this.localize('edit') + '</a></div>';
      const bar_html      = '<div id="locomotive-highlighter-bar" class="locomotive-highlighter-text"></div>';

      $(this.el).append(actions_html);
      $(this.el).append(bar_html);

      return this.$('.locomotive-highlighter-text').hide();
    }

    show(event) {
      const $highliter  = this.$('.locomotive-highlighter-text');
      const offset      = this.find_element_offset(event);

      this.clear_hiding_timeout();

      // show actions
      const $action = $highliter.first().show();
      $action.offset({'top': parseInt(offset.top) - 32, 'left': parseInt(offset.left) - 10});
      $action.width(offset.width).show();

      // show bar
      const $bar = $highliter.last().show();
      $bar.offset({'top': parseInt(offset.top), 'left': parseInt(offset.left) - 10});
      return $bar.height(offset.height).show();
    }

    hide(event) {
      return this.hiding_timeout = setTimeout(( () => {
        return this._hide();
      }
      ), 600);
    }

    _hide() {
      return this.$('.locomotive-highlighter-text').hide();
    }

    clear_hiding_timeout() {
      // stop the process of hiding the selectors
      if (this.hiding_timeout != null) { return clearTimeout(this.hiding_timeout); }
    }

    adjust_height() {
      return this.$('.locomotive-editable-text').each(function() {
        let height = $(this).height();
        if (height === 0) { return height = $(this).css('display', 'block').height(); }
      });
    }

    find_element_offset(event) {
      let $el = $(event.target);
      if (!$el.hasClass('locomotive-editable-text')) { $el = $el.parents('.locomotive-editable-text'); }

      // keep track of the ID of the highlighted text
      this.highlighted_element_id = $el.data('element-id');

      return _.extend($el.offset(), {height: $el.height(), width: $el.width()});
    }

    localize(key) {
      return this.options.button_labels[key];
    }

    remove() {
      super.remove(...arguments);
      if (this.hiding_timeout != null) { return clearTimeout(this.hiding_timeout); }
    }
  });
  Cls.initClass();
})();
