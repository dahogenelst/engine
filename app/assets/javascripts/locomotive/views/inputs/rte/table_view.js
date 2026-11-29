(function() {
  Locomotive.Views.Inputs.Rte ||= {};

  Locomotive.Views.Inputs.Rte.TableView = class TableView extends Backbone.View {

    initialize() {
      _.bindAll(this, 'apply', 'apply_on_enter', 'show', 'hide');

      this.rte      = this.options.rte;
      this.$link    = this.$('.rte-toolbar a.table');
      return this.$content = this.$link.next('.table-dialog-content');
    }

    render() {
      if (this.$link.length === 0) { return; }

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
      this.$link.data('bs.popover').setContent();

      this.$link.on('click', this.show);
      this.$content.on('click', '.apply',  this.apply);
      this.$content.on('click', '.cancel', this.hide);
      return this.$content.on('keydown', 'input', this.apply_on_enter);
    }

    apply_on_enter(event) {
      if (event.key === 'Enter') { return this.apply(event); }
    }

    apply(event) {
      event.preventDefault();
      this.rte.table({
        cols:       parseInt(this._input_el('cols').val()) || 1,
        rows:       parseInt(this._input_el('rows').val()) || 1,
        className:  this._input_el('class_name').val(),
        head:       this._input_el('head').last().bootstrapSwitch('state')
      });

      return this.hide();
    }

    show(event) {
      event.preventDefault();
      this.$content.parents('form')[0].reset();
      return this.$link.popover('toggle');
    }

    hide(event) {
      if (event != null) {
        event.preventDefault();
      }
      return this.$link.popover('hide');
    }

    _input_el(property, type) {
      type ||= 'input';
      const name = `rte_input_table_form[${property}]`;
      return this.$content.find(`${type}[name=\"${name}\"]`);
    }

    remove() {
      if (this.$link.length === 0) { return; }
      this.$link.off('click', this.show);
      this.$content.off('click', '.apply',  this.apply);
      this.$content.off('click', '.cancel', this.hide);
      this.$content.off('keydown', 'input', this.apply_on_enter);
      return this.$link.popover('destroy');
    }
  };
})();
