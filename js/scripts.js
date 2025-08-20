// DOM ready helper
function onReady(fn){
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fn, { once:true });
    } else {
        fn();
    }
}

onReady(() => {
    const header = document.querySelector('header');
    const mainFirstChild = document.querySelector('main > *:first-child');
    const sections = document.querySelectorAll('section');

    // --- Bulletproof header offset: set CSS var + pad only main's first child ---
    const applyHeaderOffset = () => {
        if (!header) return;
        const h = Math.ceil(header.getBoundingClientRect().height);
        document.documentElement.style.setProperty('--header-h', h + 'px');
        if (mainFirstChild) mainFirstChild.style.paddingTop = (h + 12) + 'px';
        sections.forEach(s => s.style.scrollMarginTop = (h + 16) + 'px');
    };

    // Track header size changes (wraps, zoom, font swap)
    if (window.ResizeObserver && header) {
        const ro = new ResizeObserver(applyHeaderOffset);
        ro.observe(header);
    }
    window.addEventListener('load', applyHeaderOffset);
    window.addEventListener('resize', applyHeaderOffset);
    requestAnimationFrame(() => requestAnimationFrame(applyHeaderOffset));
    applyHeaderOffset();

    // --- Dock toggle ---
    const dock = document.getElementById('dock');
    const dockToggle = document.getElementById('dockToggle');
    const dockMenu = document.getElementById('dockMenu');

    if (dock && dockToggle && dockMenu){
        dockToggle.addEventListener('click', () => {
            dock.classList.toggle('expanded');
            const expanded = dock.classList.contains('expanded');
            dockToggle.setAttribute('aria-expanded', String(expanded));
            dockMenu.setAttribute('aria-hidden', String(!expanded));
        });

        dock.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && dock.classList.contains('expanded')) {
                dock.classList.remove('expanded');
                dockToggle.setAttribute('aria-expanded', 'false');
                dockMenu.setAttribute('aria-hidden', 'true');
                dockToggle.focus();
            }
        });
    }

    // --- Scroll progress bar ---
    const progress = document.getElementById('scrollProgress');
    const updateProgress = () => {
        if (!progress) return;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
        progress.style.width = pct + '%';
    };
    window.addEventListener('scroll', updateProgress, { passive:true });
    window.addEventListener('resize', updateProgress);
    updateProgress();

    // --- AOS-like reveals (alternate L/R unless data-anim set) ---
    const reveals = Array.from(document.querySelectorAll('.reveal'));
    reveals.forEach((el, i) => {
        const explicit = el.getAttribute('data-anim');
        el.classList.add(explicit || (i % 2 === 0 ? 'slide-left' : 'slide-right'));
    });

    const io = ('IntersectionObserver' in window)
        ? new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { root:null, threshold:0.12, rootMargin:'0px 0px -60px 0px' })
        : null;

    if (io) reveals.forEach(el => io.observe(el));
    else {
        const fallback = () => {
            const wh = window.innerHeight;
            reveals.forEach(el => {
                if (el.getBoundingClientRect().top < wh - 100) el.classList.add('visible');
            });
        };
        window.addEventListener('scroll', fallback, { passive:true });
        fallback();
    }
});
