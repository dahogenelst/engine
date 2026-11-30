import TomSelect from 'tom-select';

// The tags fields (custom fields): the tags of a comma separated text, typed or picked again.
export default function tags(form) {
  return [...form.querySelectorAll('.input.tags input[type=text]')].map(input => {
    const select = new TomSelect(input, { create: true, delimiter: ',', persist: false, plugins: ['remove_button'] });
    return () => select.destroy();
  });
}
