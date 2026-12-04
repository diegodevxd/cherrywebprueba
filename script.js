document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;

    /* ---------- Enlace de correo: mailto en móvil, Gmail web en escritorio ---------- */
    if (!isTouch) {
        document.querySelectorAll('.js-mail').forEach((link) => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetUrl = link.dataset.mailWeb || link.href;
                window.open(targetUrl, '_blank', 'noopener');
            });
        });
    }

    /* ---------- Hero: selector manual de vista dentro de la cereza principal ---------- */
    const heroAvifMob = document.getElementById('heroSrcAvifMob');
    const heroAvif = document.getElementById('heroSrcAvif');
    const heroWebpMob = document.getElementById('heroSrcWebpMob');
    const heroWebp = document.getElementById('heroSrcWebp');
    const heroImg = document.getElementById('heroMainImg');
    const lensMeta = {
        '1': { alt: 'Desarrollo web a medida en código para negocios' },
        '2': { alt: 'Equipo colaborando frente a laptops en sitio multipágina' },
        '4': { alt: 'Panel de métricas y sistemas automatizados 24/7' }
    };
    const lensButtons = Array.from(document.querySelectorAll('[data-hero-lens]'));
    if (heroAvif && heroWebp && heroImg && lensButtons.length) {
        lensButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.heroLens;
                if (!lensMeta[id]) return;
                lensButtons.forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle('active', active);
                    b.setAttribute('aria-pressed', String(active));
                });
                if (heroAvifMob) heroAvifMob.srcset = `img/hero/hero-${id}-480.avif`;
                if (heroWebpMob) heroWebpMob.srcset = `img/hero/hero-${id}-480.webp`;
                heroAvif.srcset = `img/hero/hero-${id}-800.avif`;
                heroWebp.srcset = `img/hero/hero-${id}-800.webp`;
                heroImg.src = `img/hero/hero-${id}-800.webp`;
                heroImg.alt = lensMeta[id].alt;
            });
        });
    }

    /* ---------- Dispositivos: pestañas + carga de iframe bajo demanda ---------- */
    const deviceTabs = Array.from(document.querySelectorAll('[data-device-tab]'));
    const svcRows = Array.from(document.querySelectorAll('.svc-row[data-device-key]'));
    const devicesTrack = document.querySelector('.devices');
    if (deviceTabs.length && svcRows.length) {
        const activateDevice = (key, scrollToIt = true) => {
            deviceTabs.forEach((btn) => {
                const active = btn.dataset.deviceTab === key;
                btn.classList.toggle('active', active);
                btn.setAttribute('aria-pressed', String(active));
            });
            svcRows.forEach((row) => {
                const match = row.dataset.deviceKey === key;
                row.classList.toggle('is-active', match);
                row.classList.toggle('is-dimmed', !match);
                if (match && scrollToIt && devicesTrack && devicesTrack.scrollWidth > devicesTrack.clientWidth + 4) {
                    const left = row.offsetLeft - (devicesTrack.clientWidth - row.clientWidth) / 2;
                    devicesTrack.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? 'auto' : 'smooth' });
                }
            });
        };
        deviceTabs.forEach((btn) => {
            btn.addEventListener('click', () => activateDevice(btn.dataset.deviceTab, true));
        });
    }

    document.querySelectorAll('[data-live-demo]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const row = btn.closest('.svc-row');
            const screen = row?.querySelector('.device-screen');
            if (!screen) return;
            const existing = screen.querySelector('iframe');
            const shot = screen.querySelector('picture');
            if (existing) {
                existing.remove();
                if (shot) shot.style.display = '';
                btn.textContent = 'Probar en vivo';
                btn.classList.remove('is-live');
                btn.setAttribute('aria-pressed', 'false');
                return;
            }
            const iframe = document.createElement('iframe');
            iframe.src = btn.dataset.liveDemo;
            iframe.title = btn.dataset.liveTitle || 'Vista interactiva de demo';
            iframe.loading = 'eager';
            if (shot) shot.style.display = 'none';
            screen.appendChild(iframe);
            btn.textContent = 'Cerrar vista en vivo';
            btn.classList.add('is-live');
            btn.setAttribute('aria-pressed', 'true');
        });
    });

    /* ---------- Navbar: borde al hacer scroll + sección activa ---------- */
    const navbar = document.getElementById('nav');
    const onScroll = () => navbar?.classList.toggle('scrolled', window.scrollY > 24);
    requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });

    const navAnchors = Array.from(document.querySelectorAll('#navLinks a[href^="#"]:not(.btn-nav)'));
    const observedSections = navAnchors
        .map((a) => ({ link: a, el: document.querySelector(a.getAttribute('href')) }))
        .filter((x) => x.el);
    if ('IntersectionObserver' in window && observedSections.length) {
        const navIo = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = '#' + entry.target.id;
                navAnchors.forEach((a) => {
                    if (a.getAttribute('href') === id) a.setAttribute('aria-current', 'location');
                    else a.removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 });
        observedSections.forEach((s) => navIo.observe(s.el));
    }

    /* ---------- Mobile menu ---------- */
    const burger = document.getElementById('burger');
    const navLinks = document.getElementById('navLinks');
    const closeMenu = () => {
        if (!navLinks || !burger) return;
        navLinks.classList.remove('open');
        burger.classList.remove('open');
        document.body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
    };
    if (burger && navLinks) {
        burger.addEventListener('click', () => {
            const open = navLinks.classList.toggle('open');
            burger.classList.toggle('open', open);
            document.body.classList.toggle('menu-open', open);
            burger.setAttribute('aria-expanded', String(open));
        });
        navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
        document.addEventListener('click', (e) => {
            if (document.body.classList.contains('menu-open') &&
                !navLinks.contains(e.target) && !burger.contains(e.target)) {
                closeMenu();
            }
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeMenu();
        });
    }

    /* ---------- Carrusel de conceptos (flechas) ---------- */
    const concepts = document.querySelector('[data-concepts]');
    if (concepts) {
        const track = concepts.querySelector('[data-concepts-track]');
        const prevBtn = concepts.querySelector('[data-concepts-prev]');
        const nextBtn = concepts.querySelector('[data-concepts-next]');
        const step = () => {
            const first = track?.firstElementChild;
            return first ? first.getBoundingClientRect().width + 18 : 310;
        };
        if (nextBtn && track) nextBtn.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
        if (prevBtn && track) prevBtn.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    }

    /* ---------- Simulador exprés ---------- */
    const sim = document.querySelector('[data-sim]');
    if (sim) {
        const segSections = sim.querySelector('[data-sim-sections]');
        const chatbotBtn = sim.querySelector('[data-sim-toggle="chatbot"]');
        const tiendaBtn = sim.querySelector('[data-sim-toggle="tienda"]');
        const amountEl = sim.querySelector('[data-sim-amount]');
        const pkgEl = sim.querySelector('[data-sim-pkg]');
        let sections = 4;
        const extras = { chatbot: false, tienda: false };
        const fmt = (n) => '$' + n.toLocaleString('es-MX');

        const recompute = () => {
            const base = sections === 4 ? 5000 : sections === 6 ? 8000 : 10000;
            const pkg = sections === 4 ? 'Launch Kit' : sections === 6 ? 'Next Level' : 'Rise Plus';
            const chatIncluded = sections >= 6;
            let total = base;
            if (extras.chatbot && sections === 4) total += 1500;
            if (extras.tienda) total += 3000;

            if (chatbotBtn) {
                chatbotBtn.classList.toggle('is-included', chatIncluded);
                chatbotBtn.classList.toggle('active', !chatIncluded && extras.chatbot);
                chatbotBtn.textContent = chatIncluded ? 'Chatbot 24/7 · Incluido' : 'Chatbot 24/7';
                chatbotBtn.setAttribute('aria-pressed', String(chatIncluded || extras.chatbot));
            }

            amountEl.textContent = fmt(total);
            pkgEl.textContent = 'Paquete ' + pkg;
        };

        segSections.querySelectorAll('button').forEach((b) => {
            b.addEventListener('click', () => {
                segSections.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
                b.classList.add('active');
                sections = parseInt(b.dataset.val, 10);
                recompute();
            });
        });
        if (chatbotBtn) {
            chatbotBtn.addEventListener('click', () => {
                if (sections >= 6) return;
                extras.chatbot = !extras.chatbot;
                recompute();
            });
        }
        if (tiendaBtn) {
            tiendaBtn.addEventListener('click', () => {
                extras.tienda = !extras.tienda;
                tiendaBtn.classList.toggle('active', extras.tienda);
                tiendaBtn.setAttribute('aria-pressed', String(extras.tienda));
                recompute();
            });
        }
    }

    /* ---------- Accordion: mantener un elemento abierto a la vez ---------- */
    const accItems = document.querySelectorAll('.accordion details');
    accItems.forEach((item) => {
        item.addEventListener('toggle', () => {
            if (item.open) {
                accItems.forEach((other) => { if (other !== item) other.open = false; });
            }
        });
    });

    /* ---------- Selección de paquete -> Flujo existente de Contacto / WhatsApp ---------- */
    const pkgMap = {
        'launch-kit': 'Launch Kit ($5,000 MXN)',
        'next-level': 'Next Level ($8,000 MXN)',
        'rise-plus': 'Rise Plus ($10,000 MXN)',
        'mantenimiento': 'Mantenimiento ($1,000 MXN / mes)'
    };
    const pkgNotice = document.getElementById('selectedPkgNotice');
    const waCta = document.getElementById('waCtaLink');
    const waFloat = document.getElementById('waFloatLink');
    const mailCta = document.getElementById('mailCtaLink');

    const selectPackage = (label) => {
        if (!label) return;
        if (pkgNotice) {
            pkgNotice.textContent = 'Paquete seleccionado: ' + label;
            pkgNotice.hidden = false;
        }
        const msg = 'Hola Cherry Digital, me interesa contratar el paquete ' + label + '.';
        const waHref = 'https://wa.me/5214423248171?text=' + encodeURIComponent(msg);
        if (waCta) waCta.href = waHref;
        if (waFloat) waFloat.href = waHref;
        if (mailCta) {
            const sub = encodeURIComponent('Consulta: ' + label);
            mailCta.href = 'mailto:cherry.digital15@gmail.com?subject=' + sub;
            mailCta.dataset.mailWeb = 'https://mail.google.com/mail/?view=cm&fs=1&to=cherry.digital15@gmail.com&su=' + sub;
        }
    };

    const urlPkg = new URLSearchParams(window.location.search).get('paquete');
    if (urlPkg && pkgMap[urlPkg]) {
        selectPackage(pkgMap[urlPkg]);
    }
    document.querySelectorAll('[data-select-pkg]').forEach((btn) => {
        btn.addEventListener('click', () => selectPackage(btn.dataset.selectPkg));
    });

    /* ---------- Ocultar botón flotante de WhatsApp cuando #contacto está visible ---------- */
    const contactSec = document.getElementById('contacto');
    if (waFloat && contactSec && 'IntersectionObserver' in window) {
        const waIo = new IntersectionObserver((entries) => {
            waFloat.classList.toggle('is-hidden', entries[0].isIntersecting);
        }, { threshold: 0.02 });
        waIo.observe(contactSec);
    }
});
