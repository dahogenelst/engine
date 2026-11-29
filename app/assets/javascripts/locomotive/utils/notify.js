(function() {
  Locomotive.notify = function(message, type) {
    const icon = type === 'danger' ?
      'exclamation-triangle'
    : type === 'success' ?
      'check'
    :
      'exclamation-circle';

    return $.notify({ message, icon: `fa fa-${icon}` }, {
      type,
      placement: {
        from:   'bottom',
        align:  'right'
      }
    }
    );
  };
})();
