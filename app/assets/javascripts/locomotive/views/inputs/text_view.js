(function() {
  Locomotive.Views.Inputs ||= {};

  const Cls = (Locomotive.Views.Inputs.TextView = class TextView extends Backbone.View {
    static initClass() {
    
      this.prototype.events = {
        'change input[type=text]':    'content_change',
        'paste input[type=text]':     'content_change',
        'keyup input[type=text]':     'content_change',
        'highlight input[type=text]': 'highlight',
        'change textarea':            'content_change',
        'paste textarea':             'content_change',
        'keyup textarea':             'content_change',
        'highlight textarea':         'highlight'
      };
    }

    content_change(event) {
      PubSub.publish('inputs.text_changed', {
        view:     this,
        content:  this.text_value($(event.target))
      }
      );

      return true;
    }

    text_value(textarea) {
      return textarea.val();
    }

    highlight(event) {
      return $(event.target).trigger('focus');
    }
  });
  Cls.initClass();
})();
