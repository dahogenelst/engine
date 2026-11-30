// The color fields (custom fields): the text keeps the value (any CSS color); a color input next to it picks one.
// Not the color input alone: it only knows #rrggbb and would turn the other values into black.
const HEX = /^#[0-9a-f]{6}$/i;

export default function colors(form) {
  return [...form.querySelectorAll('.input.color input[type=text]')].map(input => {
    const swatch = Object.assign(document.createElement('input'), { type: 'color', className: 'form-control-color' });
    const sync   = () => { if (HEX.test(input.value)) swatch.value = input.value; };
    const pick   = () => { input.value = swatch.value; input.dispatchEvent(new Event('input', { bubbles: true })); };

    sync();
    swatch.addEventListener('input', pick);
    input.addEventListener('input', sync);
    input.parentElement.querySelector('.input-group-addon').replaceWith(swatch); // the swatch of the colorpicker (ColorInput)

    return () => { swatch.remove(); input.removeEventListener('input', sync); };
  });
}
