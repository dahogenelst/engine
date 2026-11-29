(function() {
  window.Select2Helpers = (function() {

    const default_build_options = input => ({
      minimumInputLength:   1,
      quietMillis:          100,
      formatNoMatches:      input.data('no-matches'),
      formatSearching:      input.data('searching'),
      formatInputTooShort:  input.data('too-short'),

      ajax: {
        url:      input.data('list-url'),
        dataType: 'json',
        data(params) {
          return {
            q:    params.term,
            page: params.page
          };
        },
        processResults(data, params) {
          return {
            results: build_results(data, input.data('label-method'), input.data('group-by')),
            pagination: {
              more: data.length === input.data('per-page')
            }
          };
        }
      }
    });

    var build_results = function(raw_data, label_method, group_by) {
      return _.tap([], list => {
        return _.each(raw_data, data => {
          if ((this.collection == null) || (this.collection.get(data._id) == null)) {
            data.text = data[label_method];

            if (group_by != null) {
              const group_name = _.result(data, group_by);

              // does the group exist?
              let group = _.find(list, _group => _group.text === group_name);

              if (group == null) {
                // build a new group
                group = { text: group_name, children: [] };
                list.push(group);
              }

              return group.children.push(data);
            } else {
              return list.push(data);
            }
          }
        });
      });
    };

    return {
      build(input, options) {
        options   ||= {};
        const _options  = _.extend(default_build_options(input), options);

        return input.select2(_options);
      }
    };

  })();
})();
