const preview = document.querySelector('#preview');
const previewImage = new Image();
previewImage.className = 'preview-image';
previewImage.hidden = true;
preview.querySelector('.preview-media').append(previewImage);
const original = preview.querySelector('.preview-original');
const caption = preview.querySelector('#preview-caption');
const close = preview.querySelector('.preview-close');
const previous = preview.querySelector('.preview-prev');
const next = preview.querySelector('.preview-next');
let entries = [];
let current = 0;
let request = 0;
let trigger;

function showImage(index) {
    current = (index + entries.length) % entries.length;
    const link = entries[current];
    const label = link.dataset.caption ?? link.querySelector('img')?.alt ?? link.textContent.trim();
    const position = entries.length > 1 ? ` · ${current + 1}/${entries.length}` : '';
    const pending = ++request;

    previewImage.hidden = true;
    previewImage.alt = label;
    caption.textContent = `Загружаю: ${label}${position}`;
    previous.disabled = next.disabled = entries.length < 2;
    original.href = link.href;
    previewImage.src = link.href;
    previewImage.decode().then(() => {
        if (pending !== request) return;
        previewImage.hidden = false;
        caption.textContent = label + position;
    }).catch(() => {
        if (pending !== request) return;
        caption.textContent = 'Изображение не загрузилось. ';
        const source = document.createElement('a');
        source.href = link.href;
        source.textContent = 'Открыть файл';
        caption.append(source);
    });
}

if (typeof preview.showModal === 'function') {
    document.querySelectorAll('[data-gallery]').forEach(gallery => {
        gallery.addEventListener('click', event => {
            const link = event.target.closest('a[data-image]');
            if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;

            event.preventDefault();
            entries = [...gallery.querySelectorAll('a[data-image]')];
            trigger = link;
            showImage(entries.indexOf(link));
            preview.showModal();
        });
    });

    close.addEventListener('click', () => preview.close());
    previous.addEventListener('click', () => showImage(current - 1));
    next.addEventListener('click', () => showImage(current + 1));
    preview.addEventListener('keydown', event => {
        if (entries.length < 2) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            showImage(current + (event.key === 'ArrowLeft' ? -1 : 1));
        }
    });
    preview.addEventListener('click', event => {
        if (event.target === preview) preview.close();
    });
    preview.addEventListener('close', () => {
        request++;
        previewImage.hidden = true;
        previewImage.removeAttribute('src');
        trigger?.focus({ preventScroll: true });
    });
}

const caseView = document.querySelector('.case-view');
const casePicker = caseView.querySelector('.case-picker');
const screenButtons = [...casePicker.querySelectorAll('button')];

function selectScreen(selected) {
    for (const button of screenButtons) {
        const active = button === selected;
        document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
        button.setAttribute('aria-pressed', String(active));
    }
}

for (const button of screenButtons) {
    button.addEventListener('click', () => selectScreen(button));
}
selectScreen(casePicker.querySelector(matchMedia('(max-width: 700px)').matches
    ? '[aria-controls="club-mobile"]'
    : '[aria-controls="club-home"]'));
caseView.classList.add('is-interactive');
casePicker.hidden = false;
