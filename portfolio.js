const preview = document.querySelector('#preview');
const previewImage = new Image();
previewImage.className = 'preview-image';
previewImage.hidden = true;
preview.querySelector('.preview-media').append(previewImage);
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

const poster = document.querySelector('.hero-poster');
const portrait = document.querySelector('.portrait img');
const pointerMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let frame = 0;

function resetPortrait() {
    cancelAnimationFrame(frame);
    portrait.style.transform = '';
}

poster.addEventListener('pointermove', event => {
    if (!pointerMotion.matches || event.pointerType !== 'mouse') return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
        const bounds = poster.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        portrait.style.transform = `perspective(1000px) translate3d(${x * 16}px, ${y * 6}px, 0) rotateY(${x * 5}deg)`;
    });
});
poster.addEventListener('pointerleave', resetPortrait);
pointerMotion.addEventListener('change', resetPortrait);
