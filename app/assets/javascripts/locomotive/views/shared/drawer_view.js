(function() {
  Locomotive.Views.Shared ||= {};

  const Cls = (Locomotive.Views.Shared.DrawerView = class DrawerView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.content-main > .drawer';
    
      this.prototype.delays = {
        fade:   50, // see the _transitions.css.scss file
        remove: 200
      };
    
      this.prototype.events =
        {'click .close-button': 'close'};
    }

    initialize() {
      this.stack = [];
      return super.initialize(...arguments);
    }

    open(url, view_klass, options) {
      options ??= {};
      console.log(`[DrawerView] open, stack(${this.stack.length}) opened = ${$(this.el).hasClass('drawer-open')}, ${url}`);
      const entry = { url, view_klass, options };
      return this.push(entry);
    }

    close() {
      console.log(`[DrawerView] close, stack(${this.stack.length})`);
      return this.pop();
    }

    push(entry) {
      this.hide(this.last_entry());
      this.stack.push(entry);
      return this.show(entry);
    }

    pop() {
      const entry = this.stack.pop();
      return this.hide(entry, () => this.show(this.last_entry()));
    }

    replace(entry) {
      const last_entry = this.stack.pop();
      const _container = this.container(true);

      this.stack.push(entry);

      if (entry.url != null) {
        return _container.load(entry.url, () => {
          if (last_entry) { last_entry.view.remove(); }
          return this._show(entry, _container);
        });
      } else {
        return this._show(entry, _container);
      }
    }

    show(entry) {
      if (entry === null) { return; }

      // if first time the drawer is opened, we do not need to wait
      // for the fading out of the previous screen
      const timeout = this.stack.length === 1 ? 0 : this.delays.fade;

      return setTimeout(() => {
        const _container  = this.container();
        if (entry.url != null) {
          return _container.load(entry.url, () => {
            return this._show(entry, _container);
          });
        } else {
          return this._show(entry, _container);
        }
      }
      , timeout);
    }

    hide(entry, callback) {
      if (this.stack.length === 0) {
        // $('body').removeClass('drawer-opened')
        $(this.el).removeClass('drawer-open');
      } else {
        if (entry != null) { entry.view.$el.addClass('fadeout'); }
      }

      return setTimeout(() => {
        if (entry != null) {
          if (entry.view.hide_from_drawer != null) { entry.view.hide_from_drawer(this.stack.length); }
          entry.view.remove();
        }

        if (callback != null) { return callback(); }
      }
      , this.delays.remove);
    }

    last_entry() {
      if (this.stack.length === 0) {
        return null;
      } else {
        return this.stack[this.stack.length - 1];
      }
    }

    container(preserve) {
      if ((preserve != null) && preserve) {
        return this.$('> .content-inner').find('> div');
      } else {
        return this.$('> .content-inner').html('<div></div>').find('> div');
      }
    }

    _show(entry, container) {
      const _klass      = entry.view_klass;
      const attributes  = _.extend({ el: container, drawer: this }, entry.options);

      entry.view = new _klass(attributes);
      entry.view.render();

      // $('body').addClass('drawer-opened')
      return $(this.el).addClass('drawer-open');
    }
  });
  Cls.initClass();
})();
