// Shows a message from JavaScript the way the flash messages are shown: a toast (see shared/_toasts).
export default function notify(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'alert');
  toast.dataset.controller = 'toast';
  toast.innerHTML = '<div class="d-flex"><div class="toast-body"></div>' +
    '<button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>';
  toast.querySelector('.toast-body').textContent = message;

  document.querySelector('.toast-container').append(toast);
}
