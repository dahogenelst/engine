
(function() {
  const {
    View
  } = Backbone;

  Backbone.View = View.extend({
    // https://github.com/jashkenas/backbone/issues/2822
    // a function, not a method: Backbone uses it as the constructor of the class (`new`)
    constructor: function(options) {
      this.options = options || {};
      return View.apply(this, arguments);
    },

    replace($new_el) {
      $(this.el).hide();

      $new_el.insertAfter($(this.el));

      const _view = new this.constructor({el: $new_el});
      _view.render();

      this.remove();

      return _view;
    }
  });
})();
