(function() {
  window.remote_file_to_base64 = function(url, callback) {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.responseType = 'blob';

    xhr.onload = function(event) {
      if (this.status === 200) {
        const blob = this.response;

        const reader = new window.FileReader();
        reader.readAsDataURL(blob);
        return reader.onloadend = () => callback(reader.result);
      } else {
        return callback(null);
      }
    };

    xhr.onerror = event => callback(null);

    return xhr.send();
  };

  return window.resize_image = function(image, format, callback) {
    if (format == null) {
      callback(image);
      return;
    }

    const data = new FormData();
    data.append('image', image);
    data.append('format', format);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', Locomotive.mounted_on + '/_image_thumbnail', true); // Locomotive::Middlewares::ImageThumbnail.route

    xhr.onload = function(event) {
      if (this.status === 200) {
        return callback(this.response);
      } else {
        return callback(image);
      }
    };

    xhr.onerror = event => callback(image);

    return xhr.send(data);
  };

})();
