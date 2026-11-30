import TomSelect from 'tom-select';

// The selects searching the entries of a model on the server (data-list-url): the entry a field belongs to
// (DocumentPickerInput, which can be emptied), the entry to add to a many to many list (ArrayInput with a picker).
export default function remoteSelects(form) {
  return [...form.querySelectorAll('select[data-list-url]')].map(select => {
    const { listUrl, labelMethod, placeholder } = select.dataset;
    const picker = select.closest('.document_picker');

    const tom = new TomSelect(select, {
      valueField:   '_id',
      labelField:   labelMethod,
      searchField:  [labelMethod],
      placeholder,
      plugins:      picker ? ['clear_button'] : [],
      shouldLoad:   query => query.length > 0,
      load:         async (query, callback) => {
        const url = new URL(listUrl, location.href);
        url.searchParams.set('q', query);
        try {
          callback(await (await fetch(url, { headers: { 'Accept': 'application/json' } })).json());
        } catch {
          callback();
        }
      }
    });

    // the link to edit the entry it belonged to
    if (picker) select.addEventListener('change', () => picker.querySelector('a.edit')?.classList.add('hide'));

    return () => tom.destroy();
  });
}
