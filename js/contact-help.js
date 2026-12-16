function showContactHelp(status, message, error) {
  const link = document.createElement('a');
  link.href = 'https://wa.me/50238714314';
  link.textContent = 'Contactá a la tienda por WhatsApp';
  const detail = error instanceof TypeError || error instanceof SyntaxError ? '' : error.message;
  status.replaceChildren([message, detail].filter(Boolean).join(' ') + ' ', link);
  status.hidden = false;
  status.style.display = 'block';
}
