document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Hero: carrusel accesible de 3 imágenes (con pausa y prefers-reduced-motion) ---------- */
    const carousel = document.getElementById('heroCarousel');
    const track = document.getElementById('heroCarouselTrack');
    const hcStatus = document.getElementById('hcStatus');
    const hcPrev = document.getElementById('hcPrev');
    const hcNext = document.getElementById('hcNext');
    const hcPause = document.getElementById('hcPause');
    const hcDots = Array.from(document.querySelectorAll('[data-hc-slide]'));
    const slideLabels = ['Arranque', 'Multipágina', 'Sistemas 24/7'];

    if (carousel && track && hcDots.length) {
        let slideIdx = 0;
        let userPaused = reduceMotion;
        let hoverPaused = false;
        let timerId = null;

        const updateCarousel = (manual = false) => {
            track.style.transform = `translate3d(-${slideIdx * 100}%, 0, 0)`;
            hcDots.forEach((d, idx) => {
                const active = idx === slideIdx;
                d.classList.toggle('active', active);
                d.setAttribute('aria-pressed', String(active));
            });
            if (hcStatus) {
                hcStatus.setAttribute('aria-live', manual ? 'polite' : 'off');
                hcStatus.textContent = `0${slideIdx + 1} / 0${slideLabels.length} · ${slideLabels[slideIdx]}`;
            }
        };

        const goToSlide = (nextIdx, manual = false) => {
            slideIdx = (nextIdx + slideLabels.length) % slideLabels.length;
            updateCarousel(manual);
        };

        const stopAuto = () => {
            if (timerId) {
                clearInterval(timerId);
                timerId = null;
            }
        };

        const syncAuto = () => {
            stopAuto();
            if (!userPaused && !hoverPaused && !reduceMotion) {
                timerId = setInterval(() => goToSlide(slideIdx + 1, false), 5000);
            }
        };

        const updatePauseBtn = () => {
            if (!hcPause) return;
            hcPause.setAttribute('aria-pressed', String(userPaused));
            hcPause.setAttribute('aria-label', userPaused ? 'Reanudar carrusel' : 'Pausar carrusel');
            hcPause.title = userPaused ? 'Reanudar carrusel' : 'Pausar carrusel';
            hcPause.innerHTML = userPaused
                ? '<span aria-hidden="true">&#9654;</span>'
                : '<span aria-hidden="true">&#10074;&#10074;</span>';
        };

        hcPrev?.addEventListener('click', () => { goToSlide(slideIdx - 1, true); syncAuto(); });
        hcNext?.addEventListener('click', () => { goToSlide(slideIdx + 1, true); syncAuto(); });
        hcDots.forEach((dot) => {
            dot.addEventListener('click', () => {
                goToSlide(Number(dot.dataset.hcSlide) || 0, true);
                syncAuto();
            });
        });
        hcPause?.addEventListener('click', () => {
            userPaused = !userPaused;
            updatePauseBtn();
            syncAuto();
        });

        carousel.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                goToSlide(slideIdx - 1, true);
                syncAuto();
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                goToSlide(slideIdx + 1, true);
                syncAuto();
            }
        });
        carousel.addEventListener('mouseenter', () => { hoverPaused = true; stopAuto(); });
        carousel.addEventListener('mouseleave', () => { hoverPaused = false; syncAuto(); });
        carousel.addEventListener('focusin', () => { hoverPaused = true; stopAuto(); });
        carousel.addEventListener('focusout', (e) => {
            if (!carousel.contains(e.relatedTarget)) {
                hoverPaused = false;
                syncAuto();
            }
        });

        updatePauseBtn();
        updateCarousel(false);
        syncAuto();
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
    let lastModalTrigger = null;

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
        lastModalTrigger = document.activeElement;
        const cleanUrl = url.replace('?embed=1', '');
        if (modalTitle) modalTitle.textContent = title || 'Vista interactiva de demo';
        if (modalOpenLink) modalOpenLink.href = cleanUrl;
        modalFrame.src = url;
        setModalDevice(deviceKey || 'laptop');
        demoModal.showModal();
        const activeBtn = modalDeviceBtns.find((b) => b.classList.contains('active')) || modalClose;
        activeBtn?.focus();
        requestAnimationFrame(updateModalViewportScale);
    };

    modalDeviceBtns.forEach((b) => b.addEventListener('click', () => setModalDevice(b.dataset.modalDevice)));
    if (modalClose && demoModal) {
        modalClose.addEventListener('click', () => demoModal.close());
        demoModal.addEventListener('close', () => {
            if (modalFrame) modalFrame.src = 'about:blank';
            if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
                lastModalTrigger.focus();
            }
            lastModalTrigger = null;
        });
        demoModal.addEventListener('click', (e) => {
            if (e.target === demoModal) demoModal.close();
        });
        demoModal.addEventListener('keydown', (e) => {
            if (e.key !== 'Tab' || !demoModal.open) return;
            const focusables = Array.from(
                demoModal.querySelectorAll('a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])')
            ).filter((el) => el.offsetParent !== null);
            if (!focusables.length) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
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
    const heroSection = document.getElementById('inicio');
    const navAnchors = Array.from(document.querySelectorAll('#navLinks a[href^="#"]:not(.btn-nav)'));
    const clearNavCurrent = () => navAnchors.forEach((a) => a.removeAttribute('aria-current'));

    if (navbar && sentinel && 'IntersectionObserver' in window) {
        const scrollIo = new IntersectionObserver((entries) => {
            const atTop = entries[0].isIntersecting;
            navbar.classList.toggle('scrolled', !atTop);
            if (atTop) clearNavCurrent();
        }, { threshold: 0 });
        scrollIo.observe(sentinel);
    }

    const observedSections = navAnchors
        .map((a) => ({ link: a, el: document.querySelector(a.getAttribute('href')) }))
        .filter((x) => x.el);
    if ('IntersectionObserver' in window && observedSections.length) {
        const navIo = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                if (entry.target === heroSection) {
                    clearNavCurrent();
                    return;
                }
                const id = '#' + entry.target.id;
                navAnchors.forEach((a) => {
                    if (a.getAttribute('href') === id) a.setAttribute('aria-current', 'location');
                    else a.removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 });
        if (heroSection) navIo.observe(heroSection);
        observedSections.forEach((s) => navIo.observe(s.el));
    }

    /* ---------- Mobile menu (manejo de foco por teclado, Esc e inert) ---------- */
    const burger = document.getElementById('burger');
    const navLinks = document.getElementById('navLinks');
    const menuMq = window.matchMedia('(max-width: 760px)');
    const setBackgroundInert = (state) => {
        ['main', 'footer', '#waFloatLink'].forEach((sel) => {
            const el = document.querySelector(sel);
            if (el) el.inert = state;
        });
    };
    const closeMenu = (restoreFocus = false) => {
        if (!navLinks || !burger) return;
        const wasOpen = navLinks.classList.contains('open');
        if (!wasOpen) return;
        navLinks.classList.remove('open');
        burger.classList.remove('open');
        document.body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Abrir menú');
        setBackgroundInert(false);
        if (restoreFocus) burger.focus();
    };
    const openMenu = () => {
        if (!navLinks || !burger) return;
        navLinks.classList.add('open');
        burger.classList.add('open');
        document.body.classList.add('menu-open');
        burger.setAttribute('aria-expanded', 'true');
        burger.setAttribute('aria-label', 'Cerrar menú');
        setBackgroundInert(true);
        const firstLink = navLinks.querySelector('a');
        if (firstLink) requestAnimationFrame(() => firstLink.focus());
    };
    if (burger && navLinks) {
        burger.addEventListener('click', () => {
            if (navLinks.classList.contains('open')) closeMenu(true);
            else openMenu();
        });
        navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => closeMenu(false)));
        document.addEventListener('click', (e) => {
            if (document.body.classList.contains('menu-open') &&
                !navLinks.contains(e.target) && !burger.contains(e.target)) {
                closeMenu(false);
            }
        });
        document.addEventListener('keydown', (e) => {
            if (!navLinks.classList.contains('open')) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                closeMenu(true);
                return;
            }
            if (e.key === 'Tab' && menuMq.matches) {
                const items = [burger, ...Array.from(navLinks.querySelectorAll('a'))];
                const first = items[0];
                const last = items[items.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });
        menuMq.addEventListener('change', (ev) => {
            if (!ev.matches) closeMenu(false);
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
        const corpLink = sim.querySelector('[data-sim-corp]');
        const tiendaHintEl = sim.querySelector('[data-sim-tienda-hint]');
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
                if (tiendaHintEl) tiendaHintEl.textContent = 'Integraciones y tienda se cotizan según alcance.';
                if (amountEl) amountEl.textContent = 'Por alcance';
                if (curEl) curEl.textContent = 'Entregas por etapas';
                if (pkgEl) pkgEl.textContent = 'Proyecto a la medida';
                if (corpLink) corpLink.hidden = false;
                return;
            }

            const nSec = parseInt(sections, 10);
            const base = nSec === 4 ? 5000 : nSec === 6 ? 8000 : 10000;
            const pkg = nSec === 4 ? 'Launch Kit' : nSec === 6 ? 'Next Level' : 'Rise Plus';
            const chatIncluded = nSec >= 6;
            const tiendaAllowed = nSec >= 6;
            if (!tiendaAllowed) extras.tienda = false;

            let total = base;
            if (extras.chatbot && nSec === 4) total += 1500;
            if (extras.tienda && tiendaAllowed) total += 3000;

            if (chatbotBtn) {
                chatbotBtn.disabled = false;
                chatbotBtn.classList.toggle('is-included', chatIncluded);
                chatbotBtn.classList.toggle('active', !chatIncluded && extras.chatbot);
                chatbotBtn.textContent = chatIncluded ? 'Chatbot 24/7 · Incluido' : 'Chatbot 24/7';
                chatbotBtn.setAttribute('aria-pressed', String(chatIncluded || extras.chatbot));
            }
            if (tiendaBtn) {
                tiendaBtn.disabled = !tiendaAllowed;
                tiendaBtn.textContent = tiendaAllowed ? 'Tienda en línea (+$3,000)' : 'Tienda · Desde Next Level';
                tiendaBtn.classList.toggle('active', tiendaAllowed && extras.tienda);
                tiendaBtn.setAttribute('aria-pressed', String(tiendaAllowed && extras.tienda));
            }
            if (tiendaHintEl) {
                tiendaHintEl.textContent = tiendaAllowed
                    ? `Tienda en línea en ${pkg} (+$3,000 MXN): catálogo con pedidos por WhatsApp o transferencia; sin cobro en línea por ahora.`
                    : 'Tienda en línea disponible desde Next Level (catálogo con pedidos por WhatsApp o transferencia; sin cobro en línea por ahora).';
            }

            if (amountEl) amountEl.textContent = fmt(total);
            if (curEl) curEl.textContent = 'MXN aprox.';
            if (pkgEl) pkgEl.textContent = 'Paquete ' + pkg;
            if (corpLink) corpLink.hidden = true;
        };
        recompute();

        segSections?.querySelectorAll('button').forEach((b) => {
            b.addEventListener('click', () => {
                segSections.querySelectorAll('button').forEach((x) => {
                    const active = x === b;
                    x.classList.toggle('active', active);
                    x.setAttribute('aria-pressed', String(active));
                });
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
                if (sections === 'custom' || parseInt(sections, 10) < 6) return;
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
        const errSummaryEl = document.getElementById('corpErrorSummary');
        const errSummaryList = document.getElementById('corpErrorSummaryList');
        const outBox = document.getElementById('corpResultBox');
        const previewEl = document.getElementById('corpMessagePreview');
        const truncNoteEl = document.getElementById('corpTruncNote');
        const mailBtn = document.getElementById('corpSendMail');
        const waBtn = document.getElementById('corpSendWa');
        const copyBtn = document.getElementById('corpCopyBtn');
        const copyStatus = document.getElementById('corpCopyStatus');
        const dateInput = document.getElementById('corp-fecha');
        if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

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

        const formFields = Array.from(corpForm.querySelectorAll('input, select, textarea'));
        formFields.forEach((f) => {
            const evtName = (f.tagName === 'SELECT' || f.type === 'checkbox') ? 'change' : 'blur';
            f.addEventListener(evtName, () => {
                if (f.value.trim() || f.getAttribute('aria-invalid') === 'true') {
                    setFieldError(f, validateField(f));
                }
            });
            f.addEventListener('input', () => {
                if (f.getAttribute('aria-invalid') === 'true') {
                    setFieldError(f, validateField(f));
                }
            });
        });

        corpForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const badItems = [];

            formFields.forEach((f) => {
                const msg = validateField(f);
                setFieldError(f, msg);
                if (msg) {
                    badItems.push({ field: f, msg });
                }
            });

            if (badItems.length > 0) {
                if (outBox) outBox.hidden = true;
                if (truncNoteEl) truncNoteEl.hidden = true;
                if (errSummaryEl && errSummaryList) {
                    errSummaryList.innerHTML = '';
                    badItems.forEach(({ field, msg }) => {
                        const li = document.createElement('li');
                        const a = document.createElement('a');
                        a.href = '#' + field.id;
                        a.textContent = msg;
                        a.addEventListener('click', (ev) => {
                            ev.preventDefault();
                            field.focus();
                        });
                        li.appendChild(a);
                        errSummaryList.appendChild(li);
                    });
                    errSummaryEl.hidden = false;
                }
                if (statusEl) {
                    statusEl.classList.remove('is-success');
                    statusEl.textContent = `Revisa ${badItems.length === 1 ? '1 campo pendiente' : badItems.length + ' campos pendientes'} antes de generar tu solicitud.`;
                }
                (errSummaryEl || badItems[0].field).focus();
                return;
            }
            if (errSummaryEl) errSummaryEl.hidden = true;

            const getVal = (id) => document.getElementById(id)?.value.trim() || 'No especificado';
            const buildMsg = (reqText) => [
                'Solicitud de cotización a la medida — Cherry Digital',
                `Empresa o negocio: ${getVal('corp-empresa')}`,
                `Contacto: ${getVal('corp-nombre')} (${getVal('corp-puesto')})`,
                `Correo: ${getVal('corp-correo')}`,
                `Teléfono: ${getVal('corp-telefono')}`,
                `Número de sucursales: ${getVal('corp-sucursales')}`,
                `Presupuesto aproximado: ${getVal('corp-presupuesto')}`,
                `Fecha deseada: ${getVal('corp-fecha')}`,
                `Requerimientos:\n${reqText}`,
                'Aviso de privacidad aceptado.'
            ].join('\n');

            const rawReq = getVal('corp-necesidades');
            const fullMsg = buildMsg(rawReq);
            const subject = `Cotización a la medida: ${getVal('corp-empresa')}`;
            const encSub = encodeURIComponent(subject);
            const mailPrefix = `mailto:cherry.digital15@gmail.com?subject=${encSub}&body=`;
            const waPrefix = 'https://wa.me/5214423248171?text=';
            const MAX_RAW_LINK = 1800;
            const MAX_URL_LEN = 1900;
            const truncTag = '... [resumen recortado para el enlace; usa "Copiar resumen" para enviarlo completo]';

            let linkMsg = fullMsg;
            let wasTrimmed = false;
            const fitsLinks = (msg) =>
                msg.length <= MAX_RAW_LINK &&
                (mailPrefix.length + encodeURIComponent(msg).length) <= MAX_URL_LEN &&
                (waPrefix.length + encodeURIComponent(msg).length) <= MAX_URL_LEN;

            if (!fitsLinks(linkMsg)) {
                wasTrimmed = true;
                let lo = 0;
                let hi = rawReq.length;
                while (lo < hi) {
                    const mid = Math.ceil((lo + hi) / 2);
                    const candidate = buildMsg(rawReq.slice(0, mid) + truncTag);
                    if (fitsLinks(candidate)) lo = mid;
                    else hi = mid - 1;
                }
                linkMsg = buildMsg(rawReq.slice(0, lo) + truncTag);
                if (!fitsLinks(linkMsg)) {
                    while (linkMsg.length > 0 && !fitsLinks(linkMsg)) {
                        linkMsg = linkMsg.slice(0, Math.max(0, linkMsg.length - 40));
                    }
                }
            }

            if (previewEl) previewEl.textContent = fullMsg;
            if (truncNoteEl) {
                if (wasTrimmed) {
                    truncNoteEl.textContent = 'Tu resumen supera los ~1,800 caracteres seguros para enlace. Se recortó en los botones de correo y WhatsApp para evitar errores; usa «Copiar resumen» si deseas enviarlo completo.';
                    truncNoteEl.hidden = false;
                } else {
                    truncNoteEl.hidden = true;
                    truncNoteEl.textContent = '';
                }
            }
            if (mailBtn) {
                mailBtn.href = `${mailPrefix}${encodeURIComponent(linkMsg)}`;
            }
            if (waBtn) {
                waBtn.href = `${waPrefix}${encodeURIComponent(linkMsg)}`;
            }
            if (statusEl) {
                statusEl.classList.add('is-success');
                statusEl.textContent = 'Solicitud lista. Elige enviar por correo o por WhatsApp.';
            }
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
    const waDirect = document.getElementById('waDirectLink');
    const waFloat = document.getElementById('waFloatLink');
    const mailCta = document.getElementById('mailCtaLink');
    const mailDirect = document.getElementById('mailDirectLink');

    const selectPackage = (label) => {
        if (!label) return;
        if (pkgNotice) {
            pkgNotice.textContent = 'Paquete seleccionado: ' + label;
            pkgNotice.hidden = false;
        }
        const msg = 'Hola Cherry Digital, me interesa contratar el paquete ' + label + '.';
        const waHref = 'https://wa.me/5214423248171?text=' + encodeURIComponent(msg);
        if (waCta) waCta.href = waHref;
        if (waDirect) waDirect.href = waHref;
        if (waFloat) waFloat.href = waHref;
        const mailHref = 'mailto:cherry.digital15@gmail.com?subject=' + encodeURIComponent('Consulta: ' + label);
        if (mailCta) mailCta.href = mailHref;
        if (mailDirect) mailDirect.href = mailHref;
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
