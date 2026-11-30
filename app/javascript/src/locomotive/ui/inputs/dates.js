import flatpickr from 'flatpickr';

// The date and date time fields (custom fields): a calendar. The server gives the format of moment.js (data-format,
// see BaseHelper#datetime_moment_format): flatpickr writes it with its own letters.
const FLATPICKR_LETTERS = { YYYY: 'Y', MM: 'm', DD: 'd', HH: 'H', mm: 'i' };

export default function dates(form) {
  return [...form.querySelectorAll('.input.date input[type=text], .input.date-time input[type=text]')].map(input => {
    const picker = flatpickr(input, {
      dateFormat: input.dataset.format.replace(/YYYY|MM|DD|HH|mm/g, letters => FLATPICKR_LETTERS[letters]),
      enableTime: !!input.closest('.date-time'),
      time_24hr:  true,
      allowInput: true
    });
    return () => picker.destroy();
  });
}
