(() => {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const formMsg = document.getElementById('formMsg');
  const fields = ['fullName', 'email', 'subject', 'message'].map(id => document.getElementById(id));

  const showMessage = (text, type) => {
    formMsg.textContent = text;
    formMsg.className = 'ct-form__msg ' + (type || '');
  };
  const isValidEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  fields.forEach(el => el.addEventListener('input', () => el.classList.remove('error')));

  form.addEventListener('submit', e => {
    e.preventDefault();

    let valid = true;
    fields.forEach(el => {
      if (el.value.trim() === '') { el.classList.add('error'); valid = false; }
    });
    if (!valid) { showMessage('Please fill in all fields.', 'error'); return; }

    const email = document.getElementById('email');
    if (!isValidEmail(email.value.trim())) {
      email.classList.add('error');
      showMessage('Invalid email format.', 'error');
      return;
    }

    showMessage('Thank you! Your message has been sent successfully.', 'success');
    form.reset();
    setTimeout(() => showMessage('', ''), 4000);
  });
})();
