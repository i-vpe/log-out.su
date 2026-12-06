(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const header = $('[data-header]');
  if (header) addEventListener('scroll', () => header.classList.toggle('is-scrolled', scrollY > 24), { passive: true });

  const modal = $('[data-modal]');
  document.querySelectorAll('[data-modal-open]').forEach(button => button.addEventListener('click', () => modal.showModal()));
  $('[data-modal-close]')?.addEventListener('click', () => modal.close());
  modal?.addEventListener('click', event => { if (event.target === modal) modal.close(); });

  const form = $('[data-lead-form]');
  const status = $('[data-form-status]');
  const phone = form?.elements.phone;
  phone?.addEventListener('input', () => { const digits = phone.value.replace(/\D/g, '').replace(/^8/, '7').slice(0, 11); let result = digits.startsWith('7') ? '+7' : digits ? '+' + digits : ''; if (digits.length > 1) result += ' (' + digits.slice(1, 4); if (digits.length >= 4) result += ') ' + digits.slice(4, 7); if (digits.length >= 7) result += '-' + digits.slice(7, 9); if (digits.length >= 9) result += '-' + digits.slice(9, 11); phone.value = result; });
  async function sendLead(payload) {
    // Точка подключения почты manager4341@tlk-group.ru и MAX: замените имитацию на fetch к защищённому endpoint.
    await new Promise(resolve => setTimeout(resolve, 650));
    return { ok: true, payload };
  }
  form?.addEventListener('submit', async event => {
    event.preventDefault(); status.className = 'form-status';
    const name = form.elements.name.value.trim(), phoneValue = form.elements.phone.value.replace(/\D/g, '');
    if (!name || phoneValue.length < 11) { status.textContent = 'Укажите имя и корректный номер телефона.'; return; }
    const submit = $('button[type="submit"]', form); submit.disabled = true; submit.textContent = 'Отправляем…'; status.textContent = '';
    try { await sendLead({ name, phone: form.elements.phone.value, createdAt: new Date().toISOString() }); status.textContent = 'Спасибо! Заявка принята, мы скоро свяжемся с вами.'; status.classList.add('is-success'); form.reset(); }
    catch { status.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз.'; }
    finally { submit.disabled = false; submit.textContent = 'Отправить'; }
  });

  const key = 'logout-cookie-settings'; const banner = $('[data-cookie-banner]'), cookieModal = $('[data-cookie-modal]'), analytics = $('[data-analytics-check]');
  const getSettings = () => JSON.parse(localStorage.getItem(key) || 'null');
  const enableAnalytics = () => { /* Точка подключения Яндекс.Метрики: загружайте скрипт только при getSettings()?.analytics === true. */ };
  const saveCookies = value => { localStorage.setItem(key, JSON.stringify(value)); banner?.remove(); cookieModal?.close(); if (value.analytics) enableAnalytics(); };
  const existing = getSettings(); if (existing) { if (existing.analytics) enableAnalytics(); banner?.remove(); }
  $('[data-cookie-all]')?.addEventListener('click', () => saveCookies({ necessary: true, analytics: true }));
  $('[data-cookie-essential]')?.addEventListener('click', () => saveCookies({ necessary: true, analytics: false }));
  document.querySelectorAll('[data-cookie-settings]').forEach(button => button.addEventListener('click', () => { analytics.checked = getSettings()?.analytics || false; cookieModal.showModal(); }));
  $('[data-cookie-close]')?.addEventListener('click', () => cookieModal.close());
  $('[data-cookie-save]')?.addEventListener('click', () => saveCookies({ necessary: true, analytics: analytics.checked }));

  const questions = [
    { text: 'Насколько важна для вас предсказуемость поставок?', answers: ['Критически важна', 'Важна', 'Зависит от задачи'], feedback: 'Надёжный график поставок помогает бизнесу работать без лишних остановок.' },
    { text: 'Как часто возникают срочные перевозки?', answers: ['Регулярно', 'Иногда', 'Почти никогда'], feedback: 'Для срочных задач важны скорость реакции и понятная коммуникация.' }
  ]; let index = 0; const quizQuestion = $('[data-quiz-question]'), answers = $('[data-quiz-answers]'), feedback = $('[data-quiz-feedback]'), next = $('[data-quiz-next]');
  const renderQuestion = () => { const item = questions[index]; quizQuestion.textContent = item.text; answers.innerHTML = item.answers.map(answer => `<button type="button">${answer}</button>`).join(''); feedback.textContent = ''; next.hidden = true; answers.querySelectorAll('button').forEach(button => button.addEventListener('click', () => { feedback.textContent = item.feedback; next.hidden = false; })); };
  next?.addEventListener('click', () => { index = (index + 1) % questions.length; renderQuestion(); }); if (answers) renderQuestion();
})();
