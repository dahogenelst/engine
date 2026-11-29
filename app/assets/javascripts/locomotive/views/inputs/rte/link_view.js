(function() {
  Locomotive.Views.Inputs.Rte ||= {};

  const Cls = (Locomotive.Views.Inputs.Rte.LinkView = class LinkView extends Backbone.View {
    static initClass() {
    
      this.prototype.isOpen = false;
    }

    initialize() {
      _.bindAll(this, 'apply', 'apply_on_enter', 'show', 'hide');

      this.rte        = this.options.rte;
      this.$link      = this.$('.rte-toolbar a.link');
      return this.$content   = this.$link.next('.link-dialog-content');
    }

    render() {
      this.create_popover();
      return this.attach_events();
    }

    create_popover() {
      this.$content.show();
      this.$link.popover({
        container:  this.$link.parents('fieldset'),
        placement:  'bottom',
        content:    this.$content,
        html:       true,
        sanitize:   false,
        trigger:    'manual',
        template:   '<div class="popover" role="tooltip"><div class="arrow"></div><form class="simple_form"><div class="popover-content"></div></form></div>'
      });
      return this.$link.data('bs.popover').setContent();
    }

    attach_events() {
      this.$link.on('click', this.show);
      this.$content.on('click', '.apply', this.apply);
      this.$content.on('click', '.cancel', this.hide);
      return this.$content.on('keydown', 'input', this.apply_on_enter);
    }

    detach_events() {
      this.$link.off('click', this.show);
      this.$content.off('click', '.apply', this.apply);
      this.$content.off('click', '.cancel', this.hide);
      return this.$content.off('keydown', 'input', this.apply_on_enter);
    }

    apply_on_enter(event) {
      if (event.key === 'Enter') { return this.apply(event); }
    }

    apply(event) {
      event.preventDefault();
      const url = this._input_el('url').val();

      if (!_.isEmpty(url)) {
        this.rte.link({
          href:   url,
          target: this._input_el('target', 'select').val(),
          title:  this._input_el('title').val()
        });
      }

      return this.hide();
    }

    // filled with the link under the cursor, if any
    show(event) {
      if (event != null) {
        event.preventDefault();
      }
      if (this.isOpen) { return this.hide(); }

      const link = this.rte.editor.getAttributes('link');

      // Make sure the select2 behavior is always enabled
      const $target = this._input_el('target', 'select');
      $target.select2();
      $target.data('select2').$dropdown.addClass('rte-select2-dropdown');

      this._input_el('url').val(link.href || '');
      $target.val(link.target || '').trigger('change');
      this._input_el('title').val(link.title || '');

      this.$link.popover('show');
      this._input_el('url').trigger('focus'); // first field

      return this.isOpen = true;
    }

    hide(event) {
      if (event != null) {
        event.preventDefault();
      }
      this._input_el('target', 'select').select2('close');
      this.$link.popover('hide');
      return this.isOpen = false;
    }

    _input_el(property, type) {
      type ||= 'input';
      const name = `rte_input_link_form[${property}]`;
      return this.$content.find(`${type}[name=\"${name}\"]`);
    }

    remove() {
      this.detach_events();
      this.$link.popover('destroy');
      return this.$('.popover').remove();
    }
  });
  Cls.initClass();
})();
