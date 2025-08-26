class Emitter extends EventTarget {
    on(type, listener) { this.addEventListener(type, listener); }
    emit(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail })); }
}
const bus = new Emitter();


const modal = document.getElementById('modal');

bus.on('modal:open', () => modal.setAttribute('open', ''));
bus.on('modal:close', () => modal.removeAttribute('open'));

// Buttons
document.getElementById('openBtn').addEventListener('click', () => {
    bus.emit('modal:open');
});
document.getElementById('closeBtn').addEventListener('click', () => {
    bus.emit('modal:close');
});