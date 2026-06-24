// ============================================================
// Arcane Fanpage — Animations & Responsive Scaling
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

    // ========================================================
    // 1. MOBILE SCALING — Scale 402px layout to fill viewport
    // ========================================================
    const mobileWrapper = document.querySelector('.mobile-wrapper');
    const frame2 = document.querySelector('.frame-2');

    function scaleMobile() {
        if (!mobileWrapper || !frame2) return;
        if (window.innerWidth >= 769) {
            frame2.style.transform = '';
            mobileWrapper.style.height = '';
            return;
        }
        const viewportWidth = window.innerWidth;
        const designWidth = 402;
        const scale = viewportWidth / designWidth;
        // Scale from top-left to eliminate any gap
        frame2.style.transform = `scale(${scale})`;
        frame2.style.transformOrigin = 'top left';
        mobileWrapper.style.height = (3920 * scale) + 'px';
    }

    scaleMobile();
    window.addEventListener('resize', scaleMobile);
    // Also scale on orientation change
    window.addEventListener('orientationchange', () => {
        setTimeout(scaleMobile, 150);
    });

    // ========================================================
    // 2. MOBILE SCROLL ANIMATIONS (with stagger support)
    // ========================================================
    const mobElements = document.querySelectorAll('.mob-anim');

    if (mobElements.length > 0) {
        // Group elements by their approximate vertical position for stagger
        const mobObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry, index) => {
                    if (entry.isIntersecting) {
                        // Natural stagger: small delay based on order of appearance
                        const existingDelay = entry.target.style.animationDelay;
                        if (!existingDelay || existingDelay === '0s') {
                            // Add a tiny stagger based on how many are becoming visible
                            const siblings = entry.target.parentElement.querySelectorAll('.mob-anim');
                            let sibIndex = 0;
                            siblings.forEach((s, i) => { if (s === entry.target) sibIndex = i; });
                            entry.target.style.animationDelay = (sibIndex * 0.08) + 's';
                        }
                        entry.target.classList.add('mob-visible');
                        mobObserver.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.08,
                rootMargin: '0px 0px -20px 0px',
            }
        );

        mobElements.forEach((el) => mobObserver.observe(el));
    }

    // ========================================================
    // 3. DESKTOP SCROLL ANIMATIONS
    // ========================================================
    const deskElements = document.querySelectorAll('.desk-anim');

    if (deskElements.length > 0) {
        const deskObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('desk-visible');
                        deskObserver.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: '0px 0px -60px 0px',
            }
        );

        deskElements.forEach((el) => deskObserver.observe(el));
    }

    // ========================================================
    // 4. DESKTOP HERO PARALLAX
    // ========================================================
    const heroSection = document.querySelector('.desktop-hero');
    if (heroSection && window.innerWidth >= 769) {
        const jinxBw = heroSection.querySelector('.jinx-bw');
        const jinxColor = heroSection.querySelector('.jinx-color');

        heroSection.addEventListener('mousemove', (e) => {
            const rect = heroSection.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;

            if (jinxBw) {
                jinxBw.style.transform = `translate(${x * 25}px, ${y * 18}px)`;
            }
            if (jinxColor) {
                jinxColor.style.transform = `translate(${x * -18}px, ${y * -12}px)`;
            }
        });

        heroSection.addEventListener('mouseleave', () => {
            if (jinxBw) jinxBw.style.transform = '';
            if (jinxColor) jinxColor.style.transform = '';
        });
    }

    // ========================================================
    // 5. DESKTOP NAV — Active link + auto-hide
    // ========================================================
    const navLinks = document.querySelectorAll('.nav-link');
    const desktopSections = document.querySelectorAll(
        '#hero-section, #personajes-section, #stream-section, #foros-section, #galeria-section'
    );

    if (navLinks.length > 0 && desktopSections.length > 0 && window.innerWidth >= 769) {
        const navObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = entry.target.id;
                        navLinks.forEach((link) => {
                            link.classList.toggle(
                                'active',
                                link.getAttribute('href') === `#${id}`
                            );
                        });
                    }
                });
            },
            { threshold: 0.35 }
        );
        desktopSections.forEach((section) => navObserver.observe(section));
    }

    const desktopNav = document.querySelector('.desktop-nav');
    if (desktopNav && window.innerWidth >= 769) {
        let lastScroll = 0;
        window.addEventListener('scroll', () => {
            const currentScroll = window.scrollY;
            if (currentScroll > lastScroll && currentScroll > 200) {
                desktopNav.style.transform = 'translateY(-100%)';
                desktopNav.style.transition = 'transform 0.35s ease';
            } else {
                desktopNav.style.transform = 'translateY(0)';
            }
            lastScroll = currentScroll;
        });
    }

    // ========================================================
    // 6. MOBILE — Continuous floating animation for Vi
    // ========================================================
    if (window.innerWidth < 769) {
        const viImg = document.getElementById('de-los-callejones-de-zaun-a-los-laboratorios-de-piltover-cada-rostro-en-esta-historia-acarrea-el-peso-de-una-revolucin-aqu-encontrars-a-los-hroes-villanos-y-sobrevivientes-que-dividieron-a-3-photoroom-1-2130-69');
        if (viImg) {
            // After entry animation completes, add continuous float
            viImg.addEventListener('animationend', () => {
                viImg.style.animation = 'floatY 4s ease-in-out infinite';
            });
        }

        // Pulse glow on logo after it enters
        const logoFooter = document.getElementById('logo-footer');
        if (logoFooter) {
            logoFooter.addEventListener('animationend', () => {
                logoFooter.style.animation = 'pulseGlow 3s ease-in-out infinite';
            });
        }
    }
});
