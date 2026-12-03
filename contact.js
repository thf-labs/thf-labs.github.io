// The contact form. It checks the boxes as you go, sends the note without leaving the page,
// and says plainly what happened.
// The form's data-endpoint is where the note goes. A page without one sends nothing.
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  var endpoint = form.getAttribute('data-endpoint') || '';
  var button = form.querySelector('button[type="submit"]');
  var status = document.getElementById('sent');
  var buttonWords = button.textContent;

  var fields = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    firm: document.getElementById('firm'),
    introducedBy: document.getElementById('introduced'),
    note: document.getElementById('information'),
    website: document.getElementById('website')
  };

  var CHECKS = [
    ['name', function (v) { return v ? '' : 'Please tell us your name.'; }],
    ['email', function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please give an email address we can write back to.';
    }],
    ['note', function (v) { return v ? '' : 'Please write a short note.'; }]
  ];

  function value(key) { return fields[key] ? fields[key].value.trim() : ''; }

  function mark(key, words) {
    var input = fields[key];
    var id = input.id + '-error';
    var line = document.getElementById(id);
    if (!words) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      if (line) line.remove();
      return;
    }
    if (!line) {
      line = document.createElement('p');
      line.id = id;
      line.className = 'field-error';
      input.insertAdjacentElement('afterend', line);
    }
    line.textContent = words;
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', id);
  }

  function say(words, kind) {
    status.textContent = words;
    status.className = 'sent' + (kind ? ' is-' + kind : '');
    status.hidden = !words;
  }

  // Once a box has been marked, it clears itself as soon as it is right.
  CHECKS.forEach(function (check) {
    fields[check[0]].addEventListener('input', function () {
      if (this.hasAttribute('aria-invalid')) mark(check[0], check[1](value(check[0])));
    });
  });

  function busy(on) {
    button.disabled = on;
    button.classList.toggle('is-busy', on);
    button.textContent = on ? 'Sending' : buttonWords;
  }

  function thanks() {
    var first = value('name').split(/\s+/)[0];
    var panel = document.createElement('div');
    panel.className = 'thanks';
    panel.setAttribute('role', 'status');
    panel.tabIndex = -1;
    var title = document.createElement('h3');
    title.textContent = 'Thank you, ' + first + '.';
    var line = document.createElement('p');
    line.textContent = 'Your note has reached us. We will write back to ' + value('email') + '.';
    panel.appendChild(title);
    panel.appendChild(line);
    form.replaceWith(panel);
    panel.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    say('');
    var firstWrong = null;
    CHECKS.forEach(function (check) {
      var words = check[1](value(check[0]));
      mark(check[0], words);
      if (words && !firstWrong) firstWrong = fields[check[0]];
    });
    if (firstWrong) { firstWrong.focus(); return; }

    if (!endpoint) { say('This page is not connected yet. Nothing was sent.'); return; }

    busy(true);
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: value('name'), email: value('email'), firm: value('firm'),
        introducedBy: value('introducedBy'), note: value('note'), website: value('website')
      })
    }).then(function (reply) {
      return reply.json().catch(function () { return {}; }).then(function (body) {
        if (reply.ok && body.ok) { thanks(); return; }
        throw new Error(body.error || 'not sent');
      });
    }).catch(function () {
      busy(false);
      button.textContent = 'Try again';
      say('Your note did not send. Nothing you wrote is lost. Please try again.', 'error');
    });
  });
})();
