document.addEventListener('DOMContentLoaded', () => {
    const quotes = [
        ['“Me mostraron cómo quedaría mi sonrisa desde la primera cita. Cero dolor y puntualidad impecable.”', 'Andrea Morales · Alineadores invisibles'],
        ['“Fui por un implante a Juriquilla y el seguimiento por WhatsApp fue rapidísimo.”', 'Carlos Mendoza · Implantología'],
        ['“Excelente trato con mis hijos y explicaciones súper claras desde el diagnóstico.”', 'Fernanda Ruiz · Odontología preventiva']
    ];
    let qi = 0;
    const qEl = document.getElementById('nlQuote');
    const aEl = document.getElementById('nlAuthor');
    const dotsWrap = document.getElementById('nlDots');
    const dots = quotes.map((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Testimonio ' + (i + 1));
        b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
        b.addEventListener('click', () => showQ(i));
        dotsWrap?.appendChild(b);
        return b;
    });
    const showQ = (i) => {
        qi = (i + quotes.length) % quotes.length;
        if (qEl) qEl.textContent = quotes[qi][0];
        if (aEl) aEl.textContent = quotes[qi][1];
        dots.forEach((d, idx) => {
            const active = idx === qi;
            d.classList.toggle('active', active);
            d.setAttribute('aria-pressed', String(active));
        });
    };
    showQ(0);
    document.getElementById('nlPrev')?.addEventListener('click', () => showQ(qi - 1));
    document.getElementById('nlNext')?.addEventListener('click', () => showQ(qi + 1));

    // Videos reales bajo demanda (WebM/MP4 libres de derechos alojados localmente)
    document.querySelectorAll('[data-video-src]').forEach((slot) => {
        const playBtn = slot.querySelector('.play-btn');
        playBtn?.addEventListener('click', () => {
            const base = slot.dataset.videoSrc;
            const title = slot.dataset.videoTitle || 'Video de clínica';
            if (!base) return;
            const video = document.createElement('video');
            video.controls = true;
            video.autoplay = true;
            video.muted = true;
            video.loop = true;
            video.playsInline = true;
            video.setAttribute('aria-label', title);

            const srcWebm = document.createElement('source');
            srcWebm.src = `${base}.webm`;
            srcWebm.type = 'video/webm';

            const srcMp4 = document.createElement('source');
            srcMp4.src = `${base}.mp4`;
            srcMp4.type = 'video/mp4';

            video.append(srcWebm, srcMp4);
            slot.innerHTML = '';
            slot.appendChild(video);
        });
    });

    // 2 sucursales
    const branches = [
        { title: 'Sucursal Centro', addr: 'Av. Constituyentes, Col. Centro, Querétaro.', hours: 'Lun–Sáb · 9:00 a 19:30 h' },
        { title: 'Sucursal Juriquilla', addr: 'Blvd. Villas del Mesón, Juriquilla, Querétaro.', hours: 'Lun–Vie · 10:00 a 20:00 h · Sáb 9:00 a 15:00 h' }
    ];
    const mapBox = document.getElementById('nlMapBox');
    document.querySelectorAll('[data-branch]').forEach((tab) => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('[data-branch]').forEach((t) => {
                const active = t === tab;
                t.classList.toggle('active', active);
                t.setAttribute('aria-pressed', String(active));
            });
            const b = branches[Number(tab.dataset.branch)];
            if (!mapBox || !b) return;
            mapBox.innerHTML = '';
            const t = document.createElement('p');
            t.className = 'map-title';
            t.textContent = b.title;
            const a = document.createElement('p');
            a.className = 'map-addr';
            a.textContent = b.addr;
            const h = document.createElement('p');
            h.className = 'map-hours';
            h.innerHTML = `<strong>Horarios:</strong> ${b.hours}`;
            mapBox.append(t, a, h);
        });
    });

    // Formulario avanzado
    document.getElementById('advForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const ok = document.getElementById('nlOk');
        const srv = document.getElementById('nl-service')?.value || 'Valoración';
        const br = document.getElementById('nl-branch')?.value || 'Centro';
        if (ok) {
            ok.textContent = `Cita solicitada para ${srv} en Sucursal ${br}.`;
            ok.classList.add('is-visible');
        }
    });

    // Chatbot 24/7
    if (window.initDemoChat) {
        window.initDemoChat({
            btnId: 'nlChatBtn',
            panelId: 'nlChatPanel',
            closeId: 'nlChatClose',
            logId: 'nlChatLog',
            formId: 'nlChatForm',
            inputId: 'nlChatInput',
            presets: {
                'Horarios y sucursales': 'Atendemos en Centro (Lun–Sáb 9:00–19:30) y Juriquilla (Lun–Vie 10:00–20:00, Sáb 9:00–15:00).',
                'Costo de valoración': 'La valoración diagnóstica con escaneo 3D tiene un costo de $450 MXN aplicables a tu tratamiento.',
                'Alineadores invisibles': 'Los tratamientos con alineadores duran entre 6 y 14 meses con pagos mensuales sin intereses.',
                'Opciones de pago': 'Aceptamos tarjeta de débito/crédito, transferencia y mensualidades en ortodoncia.',
                'Agendar cita': 'Puedes elegir sucursal, fecha y horario en el formulario de la sección Contacto.'
            },
            keywords: [
                { terms: ['horario', 'hora', 'abren', 'cierran', 'sabado'], answer: 'Centro abre Lun–Sáb 9:00–19:30 h; Juriquilla Lun–Vie 10:00–20:00 h y Sáb 9:00–15:00 h.' },
                { terms: ['sucursal', 'ubicacion', 'donde', 'direccion', 'juriquilla', 'centro'], answer: 'Tenemos 2 sedes en Querétaro: Col. Centro (Av. Constituyentes) y Juriquilla (Blvd. Villas del Mesón).' },
                { terms: ['precio', 'costo', 'valoracion', 'cuanto', 'consulta'], answer: 'La valoración con escaneo intraoral 3D cuesta $450 MXN y se abona si inicias tratamiento.' },
                { terms: ['alineador', 'ortodoncia', 'brackets', 'invis'], answer: 'Los alineadores invisibles se planean con escaneo 3D y tienen duración promedio de 6 a 14 meses.' },
                { terms: ['pago', 'meses', 'tarjeta', 'financiamiento'], answer: 'Aceptamos transferencia, tarjetas y planes mensuales sin intereses en ortodoncia.' },
                { terms: ['cita', 'agendar', 'reservar', 'turno'], answer: 'Llena el formulario en la sección Contacto indicando tu sucursal y horario preferido.' },
                { terms: ['hola', 'buen', 'gracias'], answer: '¡Hola! Con gusto te ayudo. Pregúntame por horarios, sucursales, valoración o alineadores.' }
            ],
            fallback: 'Puedo ayudarte con horarios, sucursales, costo de valoración, alineadores, formas de pago o cómo agendar cita.'
        });
    }
});
