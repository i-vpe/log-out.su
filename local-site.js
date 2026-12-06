/* Local behaviour added to the untouched Tilda export.
   Future Yandex.Metrika hook: call ym(COUNTER_ID, 'reachGoal', GOAL) here. */
(() => {
  const consentKey = 'log-out-cookie-consent';

  document.addEventListener('click', (event) => {
    const cookieLink = event.target.closest('a[href="#opencookiebanner"]');
    if (!cookieLink) return;
    event.preventDefault();
    localStorage.setItem(consentKey, 'preferences-opened');
  });

  document.addEventListener('submit', (event) => {
    const form = event.target.closest('#form3519261901');
    if (!form) return;
    event.preventDefault();
    event.stopImmediatePropagation();

    const name = form.elements.Name;
    const phone = form.elements.Phone;
    const isNameValid = name && name.value.trim().length > 1;
    const isPhoneValid = phone && phone.value.replace(/\D/g, '').length >= 10;
    const errorBox = form.querySelector('.js-errorbox-all');

    [name, phone].forEach((field) => field && field.setAttribute('aria-invalid', 'false'));
    if (!isNameValid || !isPhoneValid) {
      if (!isNameValid) name.setAttribute('aria-invalid', 'true');
      if (!isPhoneValid) phone.setAttribute('aria-invalid', 'true');
      if (errorBox) {
        errorBox.style.display = 'block';
        errorBox.querySelector('.js-rule-error-req').textContent = 'Укажите имя и телефон.';
      }
      return;
    }

    if (errorBox) errorBox.style.display = 'none';
    const successBox = form.querySelector('.js-successbox');
    if (successBox) {
      successBox.textContent = 'Заявка отправлена';
      successBox.style.display = 'block';
    }
    form.querySelector('.t-form__inputsbox').style.display = 'none';
    // Future delivery integration: manager4341@tlk-group.ru and MAX.
  }, true);
})();
