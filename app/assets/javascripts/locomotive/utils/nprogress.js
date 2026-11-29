(function() {
  const parent = $('.content').length > 0 ? '.content' : '.wrapper';

  if ($(parent).length > 0) {
    NProgress.configure({
      showSpinner:  false,
      ease:         'ease',
      speed:        500,
      parent
    });
  }
})();
