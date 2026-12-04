document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;

    /* ---------- Enlace de correo: mailto en móvil, Gmail web en escritorio ---------- */
    const bindMailLinks = (root = document) => {
        if (isTouch) return;
        root.querySelectorAll('.js-mail').forEach((link) => {
            if (link.dataset.mailBound) return;
            link.dataset.mailBound = '1';
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetUrl = link.dataset.mailWeb || link.href;
                window.open(targetUrl, '_blank', 'noopener');
            });
        });
    };
    bindMailLinks();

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

    /* ---------- Dispositivos: pestañas en móvil + iframe escalado con transform: scale() ---------- */
    const deviceTabs = Array.from(document.querySelectorAll('[data-device-tab]'));
    const svcRows = Array.from(document.querySelectorAll('.svc-row[data-device-key]'));
    const logicalWidths = { phone: 390, laptop: 1280, tablet: 768 };
    const screenObservers = new WeakMap();

    const applyIframeScale = (screen, iframe, logicalW) => {
        const w = screen.clientWidth;
        const h = screen.clientHeight;
        if (!w || !h || !logicalW) return;
        const scale = w / logicalW;
        iframe.style.width = `${logicalW}px`;
        iframe.style.height = `${Math.ceil(h / scale)}px`;
        iframe.style.transform = `scale(${scale})`;
        iframe.style.transformOrigin = '0 0';
    };

    const rescaleAllLiveIframes = () => {
        document.querySelectorAll('.device-screen iframe[data-logical-width]').forEach((iframe) => {
            const screen = iframe.parentElement;
            const logicalW = Number(iframe.dataset.logicalWidth) || 390;
            if (screen) applyIframeScale(screen, iframe, logicalW);
        });
    };

    if (deviceTabs.length && svcRows.length) {
        const activateDevice = (key) => {
            deviceTabs.forEach((btn) => {
                const active = btn.dataset.deviceTab === key;
                btn.classList.toggle('active', active);
                btn.setAttribute('aria-pressed', String(active));
            });
            svcRows.forEach((row) => {
                const match = row.dataset.deviceKey === key;
                row.classList.toggle('is-active', match);
            });
            requestAnimationFrame(rescaleAllLiveIframes);
        };
        deviceTabs.forEach((btn) => {
            btn.addEventListener('click', () => activateDevice(btn.dataset.deviceTab));
        });
    }

    /* ---------- Visor amplio modal para probar demos con selector de dispositivo ---------- */
    const demoModal = document.getElementById('demoModal');
    const modalFrame = document.getElementById('demoModalFrame');
    const modalViewport = document.getElementById('demoModalViewport');
    const modalTitle = document.getElementById('demoModalTitle');
    const modalOpenLink = document.getElementById('demoModalOpenLink');
    const modalClose = document.getElementById('demoModalClose');
    const modalDeviceBtns = Array.from(document.querySelectorAll('[data-modal-device]'));
    let currentModalDevice = 'laptop';

    const updateModalViewportScale = () => {
        if (!demoModal?.open || !modalFrame || !modalViewport) return;
        const targetW = logicalWidths[currentModalDevice] || 1280;
        const availW = modalViewport.clientWidth;
        const availH = modalViewport.clientHeight;
        if (!availW || !availH) return;
        const scale = Math.min(1, availW / targetW);
        modalFrame.style.width = `${targetW}px`;
        modalFrame.style.height = `${Math.ceil(availH / scale)}px`;
        modalFrame.style.transform = `scale(${scale})`;
        modalFrame.style.transformOrigin = 'top left';
        const frameWrap = modalFrame.parentElement;
        if (frameWrap) {
            frameWrap.style.width = `${Math.round(targetW * scale)}px`;
            frameWrap.style.height = `${availH}px`;
        }
    };

    const setModalDevice = (devKey) => {
        currentModalDevice = devKey;
        modalDeviceBtns.forEach((b) => {
            const active = b.dataset.modalDevice === devKey;
            b.classList.toggle('active', active);
            b.setAttribute('aria-pressed', String(active));
        });
        updateModalViewportScale();
    };

    const openDemoModal = (url, title, deviceKey) => {
        if (!demoModal || !modalFrame) return;
        const cleanUrl = url.replace('?embed=1', '');
        if (modalTitle) modalTitle.textContent = title || 'Vista interactiva de demo';
        if (modalOpenLink) modalOpenLink.href = cleanUrl;
        modalFrame.src = url;
        setModalDevice(deviceKey || 'laptop');
        demoModal.showModal();
        requestAnimationFrame(updateModalViewportScale);
    };

    modalDeviceBtns.forEach((b) => b.addEventListener('click', () => setModalDevice(b.dataset.modalDevice)));
    if (modalClose && demoModal) {
        modalClose.addEventListener('click', () => demoModal.close());
        demoModal.addEventListener('close', () => { if (modalFrame) modalFrame.src = 'about:blank'; });
        demoModal.addEventListener('click', (e) => {
            if (e.target === demoModal) demoModal.close();
        });
    }
    window.addEventListener('resize', () => {
        rescaleAllLiveIframes();
        updateModalViewportScale();
    }, { passive: true });

    document.querySelectorAll('[data-live-demo]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const row = btn.closest('.svc-row');
            const screen = row?.querySelector('.device-screen');
            if (!screen) return;
            const existing = screen.querySelector('iframe');
            const shot = screen.querySelector('picture');
            const zoomBtn = row.querySelector('[data-zoom-demo]');
            const deviceKey = row.dataset.deviceKey || 'phone';
            const logicalW = Number(btn.dataset.liveWidth) || logicalWidths[deviceKey] || 390;

            if (existing) {
                const ro = screenObservers.get(screen);
                if (ro) ro.disconnect();
                existing.remove();
                if (shot) shot.style.display = '';
                if (zoomBtn) zoomBtn.hidden = true;
                btn.textContent = 'Probar en vivo';
                btn.classList.remove('is-live');
                btn.setAttribute('aria-pressed', 'false');
                return;
            }

            const iframe = document.createElement('iframe');
            iframe.src = btn.dataset.liveDemo;
            iframe.title = btn.dataset.liveTitle || 'Vista interactiva de demo';
            iframe.loading = 'eager';
            iframe.dataset.logicalWidth = String(logicalW);
            iframe.className = 'live-scaled-frame';
            if (shot) shot.style.display = 'none';
            screen.appendChild(iframe);
            applyIframeScale(screen, iframe, logicalW);

            if ('ResizeObserver' in window) {
                const ro = new ResizeObserver(() => applyIframeScale(screen, iframe, logicalW));
                ro.observe(screen);
                screenObservers.set(screen, ro);
            }

            if (zoomBtn) zoomBtn.hidden = false;
            btn.textContent = 'Cerrar vista en vivo';
            btn.classList.add('is-live');
            btn.setAttribute('aria-pressed', 'true');
        });
    });

    document.querySelectorAll('[data-zoom-demo]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const row = btn.closest('.svc-row');
            const liveBtn = row?.querySelector('[data-live-demo]');
            openDemoModal(
                liveBtn?.dataset.liveDemo || btn.dataset.zoomDemo,
                liveBtn?.dataset.liveTitle || 'Vista ampliada de demo',
                row?.dataset.deviceKey || 'laptop'
            );
        });
    });

    /* ---------- Navbar: borde al hacer scroll sin forced reflow + sección activa ---------- */
    const navbar = document.getElementById('nav');
    const sentinel = document.getElementById('navSentinel');
    if (navbar && sentinel && 'IntersectionObserver' in window) {
        const scrollIo = new IntersectionObserver((entries) => {
            navbar.classList.toggle('scrolled', !entries[0].isIntersecting);
        }, { threshold: 0 });
        scrollIo.observe(sentinel);
    }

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

    /* ---------- Simulador exprés (incluye opción 9+ secciones / a la medida) ---------- */
    const sim = document.querySelector('[data-sim]');
    if (sim) {
        const segSections = sim.querySelector('[data-sim-sections]');
        const chatbotBtn = sim.querySelector('[data-sim-toggle="chatbot"]');
        const tiendaBtn = sim.querySelector('[data-sim-toggle="tienda"]');
        const amountEl = sim.querySelector('[data-sim-amount]');
        const curEl = sim.querySelector('[data-sim-cur]');
        const pkgEl = sim.querySelector('[data-sim-pkg]');
        const ivaEl = sim.querySelector('[data-sim-iva]');
        const corpLink = sim.querySelector('[data-sim-corp]');
        let sections = '4';
        const extras = { chatbot: false, tienda: false };
        const fmt = (n) => '$' + n.toLocaleString('es-MX');

        const recompute = () => {
            if (sections === 'custom') {
                if (chatbotBtn) {
                    chatbotBtn.disabled = true;
                    chatbotBtn.classList.remove('active', 'is-included');
                    chatbotBtn.textContent = 'Chatbot · Según alcance';
                    chatbotBtn.setAttribute('aria-pressed', 'false');
                }
                if (tiendaBtn) {
                    tiendaBtn.disabled = true;
                    tiendaBtn.classList.remove('active');
                    tiendaBtn.textContent = 'Tienda / APIs · A cotizar';
                    tiendaBtn.setAttribute('aria-pressed', 'false');
                }
                if (amountEl) amountEl.textContent = 'Por alcance';
                if (curEl) curEl.textContent = 'Cotización formal';
                if (pkgEl) pkgEl.textContent = 'Solución Corporativa';
                if (ivaEl) ivaEl.hidden = true;
                if (corpLink) corpLink.hidden = false;
                return;
            }

            const nSec = parseInt(sections, 10);
            const base = nSec === 4 ? 5000 : nSec === 6 ? 8000 : 10000;
            const pkg = nSec === 4 ? 'Launch Kit' : nSec === 6 ? 'Next Level' : 'Rise Plus';
            const chatIncluded = nSec >= 6;
            let total = base;
            if (extras.chatbot && nSec === 4) total += 1500;
            if (extras.tienda) total += 3000;

            if (chatbotBtn) {
                chatbotBtn.disabled = false;
                chatbotBtn.classList.toggle('is-included', chatIncluded);
                chatbotBtn.classList.toggle('active', !chatIncluded && extras.chatbot);
                chatbotBtn.textContent = chatIncluded ? 'Chatbot 24/7 · Incluido' : 'Chatbot 24/7';
                chatbotBtn.setAttribute('aria-pressed', String(chatIncluded || extras.chatbot));
            }
            if (tiendaBtn) {
                tiendaBtn.disabled = false;
                tiendaBtn.textContent = 'Tienda en línea';
                tiendaBtn.classList.toggle('active', extras.tienda);
                tiendaBtn.setAttribute('aria-pressed', String(extras.tienda));
            }

            if (amountEl) amountEl.textContent = fmt(total);
            if (curEl) curEl.textContent = 'MXN aprox.';
            if (pkgEl) pkgEl.textContent = 'Paquete ' + pkg;
            if (ivaEl) ivaEl.hidden = false;
            if (corpLink) corpLink.hidden = true;
        };

        segSections?.querySelectorAll('button').forEach((b) => {
            b.addEventListener('click', () => {
                segSections.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
                b.classList.add('active');
                sections = b.dataset.val || '4';
                recompute();
            });
        });
        if (chatbotBtn) {
            chatbotBtn.addEventListener('click', () => {
                if (sections === 'custom' || parseInt(sections, 10) >= 6) return;
                extras.chatbot = !extras.chatbot;
                recompute();
            });
        }
        if (tiendaBtn) {
            tiendaBtn.addEventListener('click', () => {
                if (sections === 'custom') return;
                extras.tienda = !extras.tienda;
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

    /* ---------- Formulario Corporativo / a la medida ---------- */
    const corpForm = document.getElementById('corpForm');
    if (corpForm) {
        const statusEl = document.getElementById('corpFormStatus');
        const outBox = document.getElementById('corpResultBox');
        const previewEl = document.getElementById('corpMessagePreview');
        const mailBtn = document.getElementById('corpSendMail');
        const waBtn = document.getElementById('corpSendWa');
        const copyBtn = document.getElementById('corpCopyBtn');
        const copyStatus = document.getElementById('corpCopyStatus');

        const setFieldError = (field, msg) => {
            const errEl = document.getElementById(field.id + '-error');
            if (msg) {
                field.setAttribute('aria-invalid', 'true');
                if (errEl) errEl.textContent = msg;
            } else {
                field.removeAttribute('aria-invalid');
                if (errEl) errEl.textContent = '';
            }
        };

        const validateField = (field) => {
            if (field.type === 'checkbox') {
                if (!field.checked) return 'Acepta el Aviso de Privacidad para continuar.';
                return '';
            }
            const val = field.value.trim();
            if (field.hasAttribute('required') && !val) {
                const label = corpForm.querySelector(`label[for="${field.id}"]`)?.textContent?.replace('*', '').trim() || 'Este campo';
                return `Completa el campo: ${label}.`;
            }
            if (field.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
                return 'Escribe un correo electrónico válido (ejemplo@empresa.com).';
            }
            if (field.type === 'tel' && val && val.replace(/\D/g, '').length < 8) {
                return 'Escribe un número telefónico de al menos 8 dígitos.';
            }
            return '';
        };

        corpForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const fields = Array.from(corpForm.querySelectorAll('input, select, textarea'));
            let firstBad = null;
            let errCount = 0;

            fields.forEach((f) => {
                const msg = validateField(f);
                setFieldError(f, msg);
                if (msg) {
                    errCount++;
                    if (!firstBad) firstBad = f;
                }
            });

            if (errCount > 0) {
                if (outBox) outBox.hidden = true;
                if (statusEl) {
                    statusEl.textContent = `Revisa ${errCount === 1 ? '1 campo pendiente' : errCount + ' campos pendientes'} antes de generar tu solicitud.`;
                }
                firstBad?.focus();
                return;
            }

            const getVal = (id) => document.getElementById(id)?.value.trim() || 'No especificado';
            const lines = [
                'Solicitud de cotización corporativa — Cherry Digital',
                `Empresa: ${getVal('corp-empresa')}`,
                `Contacto: ${getVal('corp-nombre')} (${getVal('corp-puesto')})`,
                `Correo: ${getVal('corp-correo')}`,
                `Teléfono: ${getVal('corp-telefono')}`,
                `Número de sucursales: ${getVal('corp-sucursales')}`,
                `Presupuesto aproximado: ${getVal('corp-presupuesto')}`,
                `Fecha deseada: ${getVal('corp-fecha')}`,
                `Requerimientos:\n${getVal('corp-necesidades')}`,
                'Aviso de privacidad aceptado.'
            ];
            const fullMsg = lines.join('\n');
            const subject = `Cotización corporativa: ${getVal('corp-empresa')}`;

            if (previewEl) previewEl.textContent = fullMsg;
            if (mailBtn) {
                const encSub = encodeURIComponent(subject);
                const encBody = encodeURIComponent(fullMsg);
                mailBtn.href = `mailto:cherry.digital15@gmail.com?subject=${encSub}&body=${encBody}`;
                mailBtn.dataset.mailWeb = `https://mail.google.com/mail/?view=cm&fs=1&to=cherry.digital15@gmail.com&su=${encSub}&body=${encBody}`;
                bindMailLinks(outBox);
            }
            if (waBtn) {
                waBtn.href = `https://wa.me/5214423248171?text=${encodeURIComponent(fullMsg)}`;
            }
            if (statusEl) statusEl.textContent = 'Solicitud lista. Elige enviar por correo o por WhatsApp.';
            if (outBox) {
                outBox.hidden = false;
                outBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
            }
        });

        copyBtn?.addEventListener('click', async () => {
            if (!previewEl?.textContent) return;
            try {
                await navigator.clipboard.writeText(previewEl.textContent);
                if (copyStatus) copyStatus.textContent = 'Resumen copiado al portapapeles.';
            } catch {
                if (copyStatus) copyStatus.textContent = 'Selecciona el texto del recuadro para copiarlo.';
            }
        });
    }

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
