(function() {
  Locomotive.Views.Inputs ||= {};

  Locomotive.Views.Inputs.DocumentPickerView = class DocumentPickerView extends Backbone.View {

    initialize() {
      super.initialize(...arguments);
      this.$input   = this.$('select');
      return this.$link    = this.$('a.edit');
    }

    render() {
      const label = this.$input.data('label');

      Select2Helpers.build(this.$input,
        {allowClear: true});

      // hide the edit button if the user changes the selected document
      this.$input.data('select2').on('unselect', el => {
        this.$link.addClass('hide');
        return setTimeout(( () => this.$input.select2('close') ), 1);
      });

      return this.$input.on('change', el => this.$link.addClass('hide'));
    }

    remove() {
      this.$input.select2('destroy');
      return super.remove(...arguments);
    }
  };
})();
