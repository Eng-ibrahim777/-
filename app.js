let audioCtx = null;
let lastHoverSoundTime = 0;

function getAudioContext() {
    if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    return audioCtx;
}

function playSound(type) {
    try {
        const ctx = getAudioContext();
        if (!ctx) return;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        if (ctx.state !== 'running') return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        if (type === 'welcome') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(660, now + 0.25);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.55);
            gainNode.gain.setValueAtTime(0.001, now);
            gainNode.gain.linearRampToValueAtTime(0.12, now + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
            osc.start(now);
            osc.stop(now + 0.75);
        } else if (type === 'hover') {
            if (now - lastHoverSoundTime < 0.055) return;
            lastHoverSoundTime = now;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(760, now);
            osc.frequency.exponentialRampToValueAtTime(980, now + 0.032);
            gainNode.gain.setValueAtTime(0.018, now);
            gainNode.gain.exponentialRampToValueAtTime(0.0005, now + 0.035);
            osc.start(now);
            osc.stop(now + 0.035);
        } else if (type === 'click') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(680, now);
            osc.frequency.exponentialRampToValueAtTime(340, now + 0.055);
            gainNode.gain.setValueAtTime(0.06, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
            osc.start(now);
            osc.stop(now + 0.065);
        } else if (type === 'modal') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(380, now);
            osc.frequency.exponentialRampToValueAtTime(640, now + 0.14);
            gainNode.gain.setValueAtTime(0.055, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            osc.start(now);
            osc.stop(now + 0.16);
        } else if (type === 'theme') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(320, now);
            osc.frequency.exponentialRampToValueAtTime(780, now + 0.28);
            gainNode.gain.setValueAtTime(0.07, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
            osc.start(now);
            osc.stop(now + 0.32);
        } else if (type === 'success') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(523.25, now);
            osc.frequency.setValueAtTime(659.25, now + 0.09);
            osc.frequency.setValueAtTime(783.99, now + 0.18);
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
            osc.start(now);
            osc.stop(now + 0.42);
        } else if (type === 'error') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(190, now);
            osc.frequency.setValueAtTime(135, now + 0.14);
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
        }
    } catch (e) {}
}
(function initModernGesturesCursorAndAudio() {
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

    const interactiveSelector = '.btn, .btn-icon-toggle, .btn-card-action, .prof-tab-pill, .tab-btn, .tag, .dev-tab-btn, .student-lab-card-btn, .btn-danger-report, .btn-admin-login-nav, .btn-add-cat, .btn-del-cat, .close-btn, .file-picker-box';

    // 1. مؤشر الماوس الذكي (Custom Cursor)
    if (isFinePointer && !reduceMotion) {
        const dot = document.createElement('div');
        dot.className = 'nl-cursor-dot';
        const ring = document.createElement('div');
        ring.className = 'nl-cursor-ring';
        const glow = document.createElement('div');
        glow.className = 'nl-cursor-glow';

        document.body.appendChild(glow);
        document.body.appendChild(ring);
        document.body.appendChild(dot);
        document.body.classList.add('has-custom-cursor');

        let mouseX = -200, mouseY = -200;
        let ringX = -200, ringY = -200;
        let glowX = -200, glowY = -200;

        window.addEventListener('pointermove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

            // إضاءة وإمالة البطاقات ثلاثية الأبعاد (3D Tilt)
            const card = e.target.closest('.file-card, .student-lab-card-btn');
            if (card) {
                const rect = card.getBoundingClientRect();
                const relX = e.clientX - rect.left;
                const relY = e.clientY - rect.top;
                card.style.setProperty('--mouse-x', `${relX}px`);
                card.style.setProperty('--mouse-y', `${relY}px`);

                const rotateY = ((relX / rect.width) - 0.5) * 6;
                const rotateX = (0.5 - (relY / rect.height)) * 6;
                card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
            }
        }, { passive: true });

        document.addEventListener('pointerout', (e) => {
            const card = e.target.closest('.file-card, .student-lab-card-btn');
            if (card && !card.contains(e.relatedTarget)) {
                card.style.transform = '';
            }
        }, { passive: true });

        function animateCursorLoop() {
            ringX += (mouseX - ringX) * 0.22;
            ringY += (mouseY - ringY) * 0.22;
            glowX += (mouseX - glowX) * 0.1;
            glowY += (mouseY - glowY) * 0.1;

            ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
            glow.style.transform = `translate3d(${glowX.toFixed(1)}px, ${glowY.toFixed(1)}px, 0)`;
            requestAnimationFrame(animateCursorLoop);
        }
        requestAnimationFrame(animateCursorLoop);

        document.addEventListener('pointerover', (e) => {
            if (e.target.closest(interactiveSelector)) {
                ring.classList.add('is-hover');
                dot.classList.add('is-hover');
                playSound('hover');
            }
        }, { passive: true });

        document.addEventListener('pointerout', (e) => {
            if (e.target.closest(interactiveSelector) && !e.relatedTarget?.closest(interactiveSelector)) {
                ring.classList.remove('is-hover');
                dot.classList.remove('is-hover');
            }
        }, { passive: true });

        window.addEventListener('pointerdown', (e) => {
            ring.classList.add('is-pressed');
            dot.classList.add('is-pressed');

            const burst = document.createElement('div');
            burst.className = 'nl-cursor-click-burst';
            burst.style.left = e.clientX + 'px';
            burst.style.top = e.clientY + 'px';
            document.body.appendChild(burst);
            setTimeout(() => burst.remove(), 620);
        }, { passive: true });

        window.addEventListener('pointerup', () => {
            ring.classList.remove('is-pressed');
            dot.classList.remove('is-pressed');
        }, { passive: true });

        document.addEventListener('mouseleave', () => {
            dot.style.opacity = '0';
            ring.style.opacity = '0';
            glow.style.opacity = '0';
        });

        document.addEventListener('mouseenter', () => {
            dot.style.opacity = '1';
            ring.style.opacity = '1';
            glow.style.opacity = '1';
        });
    }

    // 2. تموجات الضغط الفيزيائية وصوت التفاعل
    document.addEventListener('pointerdown', (e) => {
        const target = e.target.closest(interactiveSelector);
        if (!target || target.disabled) return;

        if (target.id === 'themeToggleBtn') {
            playSound('theme');
        } else {
            playSound('click');
        }

        const rect = target.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 1.9;
        const ripple = document.createElement('span');
        ripple.className = 'btn-ripple-effect';
        ripple.style.width = size + 'px';
        ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
        target.appendChild(ripple);
        setTimeout(() => ripple.remove(), 620);
    }, { passive: true });
})();