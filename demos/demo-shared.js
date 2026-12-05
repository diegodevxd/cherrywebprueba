(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') === '1') {
        const bar = document.querySelector('[data-demo-bar]');
        if (bar) bar.classList.add('is-embedded');
        document.documentElement.classList.add('demo-embedded');
    }

    // Evita saltos en chips demostrativos sin usar atributos onclick en HTML
    document.querySelectorAll('[data-demo-chip]').forEach((el) => {
        el.addEventListener('click', (e) => e.preventDefault());
    });

    // Descarga real de PDF ligero generado en memoria (para demostrar botones de descarga PDF)
    document.querySelectorAll('[data-pdf-title]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const title = btn.dataset.pdfTitle || 'Documento';
            const subtitle = btn.dataset.pdfSub || 'Archivo de ejemplo generado para la demo de Cherry Digital';
            const filename = btn.dataset.pdfFile || 'documento-demo.pdf';
            const clean = (s) => s.replace(/[()\\]/g, '').replace(/[^\x20-\x7E]/g, ' ');
            const content = `BT /F1 18 Tf 50 740 Td (${clean(title)}) Tj /F1 12 Tf 0 -28 Td (${clean(subtitle)}) Tj 0 -24 Td (Demo funcional incluida en tu paquete Cherry Digital.) Tj ET`;
            const objects = [
                '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
                '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
                '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
                `4 0 obj << /Length ${content.length} >> stream\n${content}\nendstream endobj`,
                '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj'
            ];
            let pdf = '%PDF-1.4\n';
            const offsets = [0];
            for (const obj of objects) {
                offsets.push(pdf.length);
                pdf += obj + '\n';
            }
            const xrefStart = pdf.length;
            pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
            for (let i = 1; i <= objects.length; i++) {
                pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
            }
            pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
            const blob = new Blob([pdf], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            const feedback = btn.parentElement?.querySelector('[data-pdf-status]') || document.querySelector('[data-pdf-status]');
            if (feedback) {
                feedback.textContent = `Descargando ${filename}...`;
            }
        });
    });

    // Helper común para chatbot de demos (preguntas rápidas + campo de texto con palabras clave)
    window.initDemoChat = ({ btnId, panelId, closeId, logId, formId, inputId, presets, keywords, fallback }) => {
        const btn = document.getElementById(btnId);
        const panel = document.getElementById(panelId);
        const close = document.getElementById(closeId);
        const log = document.getElementById(logId);
        const form = document.getElementById(formId);
        const input = document.getElementById(inputId);
        if (!btn || !panel || !log) return;

        const norm = (txt) => txt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const appendMsg = (text, cls) => {
            const div = document.createElement('div');
            div.className = cls;
            div.textContent = text;
            log.appendChild(div);
            log.scrollTop = log.scrollHeight;
        };
        const getFocusable = () => Array.from(
            panel.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.offsetParent !== null);

        const toggle = (force) => {
            const open = typeof force === 'boolean' ? force : !panel.classList.contains('open');
            panel.classList.toggle('open', open);
            btn.setAttribute('aria-expanded', String(open));
            if (open) {
                (input || close || getFocusable()[0])?.focus();
            } else {
                btn.focus();
            }
        };
        btn.addEventListener('click', () => toggle());
        if (close) close.addEventListener('click', () => toggle(false));

        panel.addEventListener('keydown', (e) => {
            if (!panel.classList.contains('open')) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                toggle(false);
                return;
            }
            if (e.key === 'Tab') {
                const items = getFocusable();
                if (!items.length) return;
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

        panel.querySelectorAll('[data-chat-q]').forEach((qBtn) => {
            qBtn.addEventListener('click', () => {
                const key = qBtn.dataset.chatQ;
                if (!presets[key]) return;
                appendMsg(key, 'msg-usr');
                appendMsg(presets[key], 'msg-bot');
            });
        });

        if (form && input) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const raw = input.value.trim();
                if (!raw) return;
                appendMsg(raw, 'msg-usr');
                input.value = '';
                const clean = norm(raw);
                let reply = fallback;
                for (const rule of keywords) {
                    if (rule.terms.some((t) => clean.includes(t))) {
                        reply = rule.answer;
                        break;
                    }
                }
                appendMsg(reply, 'msg-bot');
            });
        }
    };
})();
