export function initContact() {
  const button = document.querySelector('[data-copy-email]');
  const link = document.querySelector('.contact-email');
  const status = document.querySelector('.copy-status');

  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(link.textContent.trim());
      status.textContent = 'Email address copied.';
    } catch {
      status.textContent = 'Clipboard access is unavailable. Select the email address to copy it, or open the email link.';
    }
  });
}
