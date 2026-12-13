(function (global) {
  'use strict';

  var errorState = {
    name: null,
    contact: null,
    message: null
  };

  function t(key, fallback) {
    return global.EteteI18n ? global.EteteI18n.t(key, fallback) : fallback;
  }

  function isValidContact(value) {
    var trimmed = value.trim();
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    var digitsOnly = trimmed.replace(/[\s\-().+]/g, '');
    var phonePattern = /^\d{7,15}$/;
    return emailPattern.test(trimmed) || phonePattern.test(digitsOnly);
  }

  function setFieldError(inputEl, errorEl, errorKey) {
    if (!inputEl || !errorEl) return;
    if (errorKey) {
      inputEl.setAttribute('aria-invalid', 'true');
      errorEl.textContent = t('contact.form.errors.' + errorKey, '');
    } else {
      inputEl.removeAttribute('aria-invalid');
      errorEl.textContent = '';
    }
  }

  function refreshVisibleErrors() {
    var nameInput = document.getElementById('inquiry-name');
    var contactInput = document.getElementById('inquiry-contact');
    var messageInput = document.getElementById('inquiry-message');

    setFieldError(nameInput, document.getElementById('error-name'), errorState.name);
    setFieldError(contactInput, document.getElementById('error-contact'), errorState.contact);
    setFieldError(messageInput, document.getElementById('error-message'), errorState.message);
  }

  function init() {
    var form = document.getElementById('inquiry-form');
    var successBox = document.getElementById('inquiry-success');
    var resetBtn = document.getElementById('inquiry-reset-btn');

    var nameInput = document.getElementById('inquiry-name');
    var contactInput = document.getElementById('inquiry-contact');
    var messageInput = document.getElementById('inquiry-message');

    if (!form || !nameInput || !contactInput || !messageInput) return;

    function clearFieldOnInput(fieldKey, inputEl, errorEl) {
      inputEl.addEventListener('input', function () {
        if (errorState[fieldKey]) {
          errorState[fieldKey] = null;
          setFieldError(inputEl, errorEl, null);
        }
      });
    }

    clearFieldOnInput('name', nameInput, document.getElementById('error-name'));
    clearFieldOnInput('contact', contactInput, document.getElementById('error-contact'));
    clearFieldOnInput('message', messageInput, document.getElementById('error-message'));

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      errorState.name = nameInput.value.trim().length < 2 ? 'nameRequired' : null;
      errorState.contact = !isValidContact(contactInput.value) ? 'contactRequired' : null;
      errorState.message = messageInput.value.trim().length < 10 ? 'messageRequired' : null;

      refreshVisibleErrors();

      if (errorState.name || errorState.contact || errorState.message) {
        if (errorState.name) {
          nameInput.focus();
        } else if (errorState.contact) {
          contactInput.focus();
        } else {
          messageInput.focus();
        }
        return;
      }

      form.setAttribute('hidden', '');
      if (successBox) {
        successBox.removeAttribute('hidden');
        successBox.setAttribute('tabindex', '-1');
        successBox.focus();
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        errorState.name = null;
        errorState.contact = null;
        errorState.message = null;
        refreshVisibleErrors();
        if (successBox) successBox.setAttribute('hidden', '');
        form.removeAttribute('hidden');
        nameInput.focus();
      });
    }

    document.addEventListener('etete:languagechange', refreshVisibleErrors);
  }

  global.EteteContactForm = {
    init: init
  };
})(window);
