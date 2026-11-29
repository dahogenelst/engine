(function() {
  Locomotive.Views.Inputs ||= {};

  const Cls = (Locomotive.Views.Inputs.ArrayView = class ArrayView extends Backbone.View {
    static initClass() {
    
      this.prototype.events = {
        'click a.add':                'begin_add_item',
        'keypress input[type=text]':  'begin_add_item_from_enter',
        'click a.delete':             'delete_item'
      };
    }

    initialize() {
      this.$list          = this.$('.list');
      this.$new_input     = this.$('.new-field .input');
      this.$new_button    = this.$('.new-field a');

      return this.template_url   = this.$new_button.attr('href');
    }

    render() {
      this.make_sortable();
      this.make_selectable();
      return this.hide_if_empty();
    }

    make_sortable() {
      return this.$list.sortable({
        items:        '> .item',
        handle:       '.draggable',
        axis:         'y',
        placeholder:  'sortable-placeholder',
        cursor:       'move',
        start(e, ui) {
          return ui.placeholder.html('<div class="inner">&nbsp;</div>');
        },
        update:       (e, ui) => {
          return this.$list.find('> .item:not(".hide")').each(function(index) {
            return $(this).find('.position-in-list').val(index);
          });
        }
      });
    }

    make_selectable() {
      if (this.$new_input.prop('tagName') !== 'SELECT') { return; }

      if (this.$new_input.data('list-url') != null) {
        return this.make_remote_selectable();
      } else {
        return this.make_simple_selectable();
      }
    }

    make_remote_selectable() {
      Select2Helpers.build(this.$new_input);
      return this.$new_input.on('change', e => this.begin_add_item(e));
    }

    make_simple_selectable() {
      return this.$new_input.select2({
        templateResult:       this.format_select_result,
        templateSelection:    this.format_select_result
      });
    }

    format_select_result(state) {
      if (state.id == null) { return state.text; }

      const display = $(state.element).data('display');

      return $(`<span>${(display != null) ? display : state.text}</span>`);
    }

    begin_add_item_from_enter(event) {
      if (event.keyCode !== 13) { return; }
      return this.begin_add_item(event);
    }

    begin_add_item(event) {
      event.stopPropagation() & event.preventDefault();

      const item_id = this.$new_input.val();

      // don't add the new item if it's already in the list or if its id is null
      if (!this.is_unique() || (item_id === null)) { return; }

      const data = { id: item_id };
      data[this.$new_input.attr('name')] = item_id;

      return $.ajax({
        url:      this.template_url,
        data,
        success:  response => this.add_item(response)
      });
    }

    add_item(html) {
      // add to the list of items
      this.$list.append(html);
      this.showEl(this.$list);

      // refresh the text field
      return this.reset_input_field();
    }

    delete_item(event) {
      const $link = $(event.target).closest('a');

      // call the url directly
      if ($link.attr('href') !== '#') { return; }

      const $item           = $link.parents('.item');
      const $destroy_input  = $item.find('.mark-as-destroyed');

      if ($destroy_input.length > 0) {
        // mark item as destroyed and hide the item
        $destroy_input.val('1');
        $item.addClass('hide');

        this.$list.find('> .item.last-child').removeClass('last-child');
        this.$list.find('> .item:not(".hide"):last').addClass('last-child');
      } else {
        // remove the item from the dom
        $item.remove();
      }

      // do not display the list if no visible items
      return this.hide_if_empty();
    }

    hide_if_empty() {
      if (this.$list.find('> .item:not(".hide")').length === 0) {
        this.hideEl(this.$list);

        if (this.$list.hasClass('new-input-disabled')) {
          return $(this.el).find('> .form-wrapper').hide();
        }
      }
    }

    is_unique() {
      return _.indexOf(this.get_ids(), this.$new_input.val()) === -1;
    }

    get_ids() {
      return _.map(this.$list.find('> .item'), (item, i) => $(item).data('id'));
    }

    reset_input_field() {
      return this.$new_input.val(null).trigger('change');
    }

    showEl(el) { return el.removeClass('hide'); }
    hideEl(el) { return el.addClass('hide'); }
  });
  Cls.initClass();
})();
