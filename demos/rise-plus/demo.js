document.addEventListener('DOMContentLoaded', () => {
    // Testimonios
    const rpQuotes = [
        ['“Entregaron nuestra clínica en tiempo exacto y con el presupuesto acordado desde el día uno.”', 'Arq. Daniela Soto · Corporativo Jurica'],
        ['“El simulador y los renders previos nos dieron toda la confianza para aprobar la remodelación.”', 'Ing. Rodrigo Vega · Casa Campanario']
    ];
    let rpi = 0;
    const setRpQ = (i) => {
        rpi = (i + rpQuotes.length) % rpQuotes.length;
        const q = document.getElementById('rpQuote');
        const a = document.getElementById('rpAuthor');
        if (q) q.textContent = rpQuotes[rpi][0];
        if (a) a.textContent = rpQuotes[rpi][1];
    };
    document.getElementById('rpPrev')?.addEventListener('click', () => setRpQ(rpi - 1));
    document.getElementById('rpNext')?.addEventListener('click', () => setRpQ(rpi + 1));

    // Simulador
    let rate = 18500, mult = 1, area = 120;
    const areaInput = document.getElementById('rpArea');
    const areaVal = document.getElementById('rpAreaVal');
    const totalEl = document.getElementById('rpTotal');
    const updateSim = () => {
        if (areaVal) areaVal.textContent = area + ' m²';
        if (totalEl) totalEl.textContent = '$' + Math.round(area * rate * mult).toLocaleString('es-MX') + ' MXN';
    };
    document.querySelectorAll('#rpType button').forEach((b) => {
        b.addEventListener('click', () => {
            document.querySelectorAll('#rpType button').forEach((x) => {
                const active = x === b;
                x.classList.toggle('active', active);
                x.setAttribute('aria-pressed', String(active));
            });
            rate = Number(b.dataset.rate);
            updateSim();
        });
    });
    document.querySelectorAll('#rpFinish button').forEach((b) => {
        b.addEventListener('click', () => {
            document.querySelectorAll('#rpFinish button').forEach((x) => {
                const active = x === b;
                x.classList.toggle('active', active);
                x.setAttribute('aria-pressed', String(active));
            });
            mult = Number(b.dataset.mult);
            updateSim();
        });
    });
    areaInput?.addEventListener('input', () => { area = Number(areaInput.value); updateSim(); });

    // Video real bajo demanda (MP4/WebM alojado en el repo)
    document.getElementById('rpPlayBtn')?.addEventListener('click', () => {
        const box = document.getElementById('rpVideoBox');
        if (!box) return;
        const video = document.createElement('video');
        video.controls = true;
        video.autoplay = true;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute('aria-label', 'Recorrido de maqueta arquitectónica');
        const srcWebm = document.createElement('source');
        srcWebm.src = 'media/recorrido-obra.webm';
        srcWebm.type = 'video/webm';
        const srcMp4 = document.createElement('source');
        srcMp4.src = 'media/recorrido-obra.mp4';
        srcMp4.type = 'video/mp4';
        video.append(srcWebm, srcMp4);
        box.innerHTML = '';
        box.appendChild(video);
    });

    // Sedes ilimitadas
    const locs = [
        ['Estudio Centro', 'Corregidora Sur, Querétaro · Lun–Vie 9:00–18:30'],
        ['Showroom Norte', 'Zona Antea, Querétaro · Lun–Sáb 10:00–19:00'],
        ['Oficina Bajío', 'Zona Campestre, León, Gto. · Lun–Vie 9:00–18:00']
    ];
    const locBox = document.getElementById('rpLocBox');
    document.querySelectorAll('[data-loc]').forEach((t) => {
        t.addEventListener('click', () => {
            document.querySelectorAll('[data-loc]').forEach((x) => {
                const active = x === t;
                x.classList.toggle('active', active);
                x.setAttribute('aria-pressed', String(active));
            });
            const l = locs[Number(t.dataset.loc)];
            if (!locBox || !l) return;
            locBox.innerHTML = '';
            const st = document.createElement('strong');
            st.textContent = l[0];
            const p = document.createElement('p');
            p.textContent = l[1];
            locBox.append(st, p);
        });
    });

    // Formulario
    document.getElementById('rpForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        document.getElementById('rpOk')?.classList.add('is-visible');
    });

    // Chatbot 24/7
    if (window.initDemoChat) {
        window.initDemoChat({
            btnId: 'rpChatBtn',
            panelId: 'rpChatPanel',
            closeId: 'rpChatClose',
            logId: 'rpChatLog',
            formId: 'rpChatForm',
            inputId: 'rpChatInput',
            presets: {
                'Promoción VERTICE26': 'Con el código VERTICE26 recibes el anteproyecto 3D sin costo en obra integral desde 80 m².',
                'Sedes y horarios': 'Contamos con Estudio Centro, Showroom Norte (Querétaro) y Oficina Bajío (León).',
                'Garantía escrita': 'Todas nuestras obras incluyen póliza de garantía estructural de 5 años.',
                'Certificaciones': 'Trabajamos bajo gestión de calidad ISO 9001, criterios EDGE y firma de DRO.',
                'Simulador de costos': 'Usa el estimador de la sección Simulador eligiendo residencial, comercial o remodelación y tus m².'
            },
            keywords: [
                { terms: ['promo', 'codigo', 'vertice26', 'descuento', '3d'], answer: 'El código VERTICE26 incluye anteproyecto 3D sin costo al contratar obra integral desde 80 m².' },
                { terms: ['sede', 'ubicacion', 'horario', 'donde', 'leon', 'queretaro'], answer: 'Atendemos en Estudio Centro y Showroom Norte (Querétaro), y Oficina Bajío (León).' },
                { terms: ['garantia', 'poliza', 'seguro'], answer: 'Entregamos póliza de garantía estructural por 5 años en cimentación e instalaciones.' },
                { terms: ['certific', 'iso', 'edge', 'dro', 'permiso', 'licencia'], answer: 'Contamos con procesos ISO 9001, diseño sustentable EDGE y firma de DRO para licencias.' },
                { terms: ['precio', 'costo', 'metro', 'm2', 'cuanto', 'simulador', 'presupuesto'], answer: 'El rango orientativo parte de $9,800/m² en remodelación a $18,500/m² en residencial estándar; puedes ajustarlo en el Simulador.' },
                { terms: ['cita', 'reunion', 'cotiz'], answer: 'Completa el formulario de Reunión técnica en Contacto y un arquitecto dará seguimiento.' },
                { terms: ['hola', 'buen', 'gracias'], answer: '¡Hola! Pregúntame sobre el código VERTICE26, sedes, certificaciones, garantía o costos por m².' }
            ],
            fallback: 'Puedo orientarte sobre la promo VERTICE26, nuestras 3 sedes, certificaciones, garantía o estimación por m².'
        });
    }
});
