
(function() {
  $(function() {

    //
    // same height columns
    //

    jQuery.fn.equalize = function() {

      const items = this;
      let max   = -1;

      this.find_max = () => $(items).each(function(){
        // console.log(max)
        const h = $(this).height();
        return max = Math.max(h, max);
      });
      this.apply_max = () => $(items).css({'min-height': max});

      this.find_max();
      this.apply_max();
      return this;
    };

    return $('section.main > *').equalize();
  });
})();
