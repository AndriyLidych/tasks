const KEY = 'shared_message';
const input = document.getElementById('text');
const view  = document.getElementById('view');

 //actual
view.textContent = localStorage.getItem(KEY) ?? '—';
input.value = localStorage.getItem(KEY) ?? '';

// add to ctograge
input.addEventListener('input', () => {
    localStorage.setItem(KEY, input.value);
    view.textContent = input.value || '—';
});

// catch events
window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    view.textContent = e.newValue || '—';
    input.value = e.newValue || '';
});