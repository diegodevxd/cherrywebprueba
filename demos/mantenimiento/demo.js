document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('mntUpdateForm');
    const input = document.getElementById('mntPromoInput');
    const banner = document.getElementById('mntBannerText');
    const ok = document.getElementById('mntFormOk');
    const list = document.getElementById('mntBackups');
    if (!form || !input || !banner || !ok || !list) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = input.value.trim();
        if (!val) return;
        banner.textContent = val;
        ok.classList.add('is-visible');

        const li = document.createElement('li');
        const span = document.createElement('span');
        const strong = document.createElement('strong');
        strong.textContent = 'Actualización de promo aprobada';
        const br = document.createElement('br');
        const small = document.createElement('small');
        small.textContent = `“${val}”`;
        span.append(strong, br, small);

        const pill = document.createElement('span');
        pill.className = 'pill';
        pill.textContent = 'Aplicado';

        li.append(span, pill);
        list.prepend(li);
    });
});
