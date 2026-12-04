document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('simpleForm');
    const ok = document.getElementById('lkOk');
    if (form && ok) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            ok.classList.add('is-visible');
        });
    }
});
