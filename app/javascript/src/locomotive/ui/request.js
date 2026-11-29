// fetch, as JSON, with the CSRF token of the page (absent when forgery protection is off: the tests). As an XHR, like
// jQuery: the responder then puts the flash message in the X-Message header.
export default function request(url, { method = 'GET', body } = {}) {
  const token = document.querySelector('meta[name=csrf-token]');

  return fetch(url, {
    method,
    body:     body && JSON.stringify(body),
    headers:  {
      'Accept':       'application/json',
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      ...(token && { 'X-CSRF-Token': token.content })
    }
  });
}
