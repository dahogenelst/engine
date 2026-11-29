//= require ./file_view

(function() {
  Locomotive.Views.Inputs.Rte ||= {};

  // Inserts an image picked from the assets, or edits the selected image (src, title, alt, alignment)
  const Cls = (Locomotive.Views.Inputs.Rte.ImageView = class ImageView extends Locomotive.Views.Inputs.Rte.FileView {
    static initClass() {
    
      this.prototype.button = '.rte-toolbar a.image';
      this.prototype.images = true;
    }

    initialize() {
      super.initialize();
      _.bindAll(this, 'apply', 'apply_on_enter', 'hide_popover');
      return this.$popover = this.$link.next('.image-dialog-content');
    }

    render() {
      super.render();
      this.$popover.show();
      this.$link.popover({
        container:  '.main',
        placement:  'left',
        content:    this.$popover,
        html:       true,
        sanitize:   false,
        trigger:    'manual',
        template:   '<div class="popover" role="tooltip"><div class="arrow"></div><form class="simple_form"><div class="popover-content"></div></form></div>'
      });
      this.$link.data('bs.popover').setContent();

      this.$popover.on('click', '.apply', this.apply);
      this.$popover.on('click', '.cancel', this.hide_popover);
      return this.$popover.on('keydown', 'input', this.apply_on_enter);
    }

    apply_on_enter(event) {
      if (event.key === 'Enter') { return this.apply(event); }
    }

    show(event) {
      event.preventDefault();
      if (!this.rte.isActive('image')) { return this.show_picker(); }

      const image = this.rte.editor.getAttributes('image');
      this._input_el('src').val(image.src);
      this._input_el('alignment', 'select').val(image.class || '');
      this._input_el('title').val(image.title);
      this._input_el('alt').val(image.alt);
      return this.$link.popover('show');
    }

    apply(event) {
      event.preventDefault();
      this.rte.image({
        src:    this._input_el('src').val(),
        class:  this._input_el('alignment', 'select').val() || null,
        title:  this._input_el('title').val() || null,
        alt:    this._input_el('alt').val() || null
      });
      return this.hide_popover();
    }

    hide_popover(event) {
      if (event != null) {
        event.preventDefault();
      }
      return this.$link.popover('hide');
    }

    _input_el(property, type) {
      type ||= 'input';
      return this.$popover.find(`${type}[name=\"rte_input_image_form[${property}]\"]`);
    }

    remove() {
      this.$popover.off('click', '.apply', this.apply);
      this.$popover.off('click', '.cancel', this.hide_popover);
      this.$popover.off('keydown', 'input', this.apply_on_enter);
      this.$link.popover('destroy');
      return super.remove();
    }
  });
  Cls.initClass();
})();
