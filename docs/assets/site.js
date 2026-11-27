(function () {
  document.documentElement.classList.add('js');

  var menu = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (menu && nav) {
    menu.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
    });
  }

  // Hide dated lines once the date has passed.
  document.querySelectorAll('[data-until]').forEach(function (el) {
    if (Date.now() >= Date.parse(el.dataset.until)) el.hidden = true;
  });

  var form = document.getElementById('enquiry');
  if (!form) return;

  var params = new URLSearchParams(location.search);
  ['university', 'visa'].forEach(function (key) {
    var select = form.elements[key];
    var wanted = params.get(key);
    var known = Array.prototype.some.call(select.options, function (o) { return o.value === wanted; });
    if (wanted && known) select.value = wanted;
  });

  var status = form.querySelector('.status');
  var button = form.querySelector('button[type="submit"]');
  var say = function (text, bad) {
    status.textContent = text;
    status.classList.toggle('bad', !!bad);
  };

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var endpoint = form.dataset.endpoint;
    if (!endpoint) {
      say('This preview form is not connected yet. Nothing was sent.', true);
      return;
    }

    var data = Object.fromEntries(new FormData(form));
    data.consent = form.elements.consent.checked;
    data.page = location.origin + location.pathname;

    var abort = new AbortController();
    var timer = setTimeout(function () { abort.abort(); }, 25000);
    button.disabled = true;
    say('Sending your enquiry…');

    // text/plain keeps this a simple request, which Apps Script accepts across origins.
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data),
      signal: abort.signal
    })
      .then(function (response) { return response.json(); })
      .then(function (result) {
        if (!result.ok) throw new Error(result.error || 'rejected');
        form.classList.add('sent');
        say('Thank you. We have your enquiry and will be in touch.');
      })
      .catch(function () {
        button.disabled = false;
        say('We could not confirm that your enquiry arrived. Please try again, or contact us directly.', true);
      })
      .finally(function () { clearTimeout(timer); });
  });
})();
