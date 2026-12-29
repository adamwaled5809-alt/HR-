(function () {
    'use strict';

    const CONFIG = {
        isMobile: window.innerWidth <= 768,
        prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        finePointer: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
        hasWebGL: false
    };

    try {
        const canvas = document.createElement('canvas');
        CONFIG.hasWebGL = !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
    } catch (error) {
        CONFIG.hasWebGL = false;
    }

    const preloader = document.getElementById('preloader');
    const preloaderBar = document.getElementById('preloaderBar');
    const preloaderPercent = document.getElementById('preloaderPercent');

    let lenis = null;
    let lenisFrame = null;
    let loadingFinished = false;
    let loadProgress = 0;
    let loadInterval = null;
    let scrollAnimationsReady = false;

    function updatePreloader(progress) {
        loadProgress = progress;
        if (preloaderBar) preloaderBar.style.width = progress + '%';
        if (preloaderPercent) preloaderPercent.textContent = Math.round(progress) + '%';
    }

    function revealWithoutAnimations() {
        document.querySelectorAll('.hero-line-inner, .contact-line-inner').forEach(element => {
            element.style.transform = 'none';
        });
        document.querySelectorAll('.hero-sub, .hero-meta, .scroll-indicator, .contact-kicker, .contact-email, .contact-footer').forEach(element => {
            element.style.opacity = '1';
            element.style.transform = 'none';
        });
        document.querySelectorAll('.section-header, .project, .project-visual, .service, .about-lead, .about-body, .stat, .about-visual-inner').forEach(element => {
            element.style.opacity = '1';
            element.style.transform = 'none';
            element.style.clipPath = 'none';
        });
        document.querySelectorAll('.stat-number').forEach(element => {
            element.textContent = element.dataset.count || element.textContent;
        });
    }

    function initEntranceAnimations() {
        if (typeof gsap === 'undefined' || CONFIG.prefersReducedMotion) {
            revealWithoutAnimations();
            return;
        }

        gsap.set('.hero-sub, .hero-meta, .scroll-indicator', { y: 20 });

        const timeline = gsap.timeline();
        timeline.to('.hero-line-inner', {
            y: 0,
            duration: 1.2,
            stagger: 0.15,
            ease: 'power4.out'
        }).to('.hero-sub', {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out'
        }, '-=0.6').to('.hero-meta', {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out'
        }, '-=0.4').to('.scroll-indicator', {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out'
        }, '-=0.4');
    }

    function finishLoading() {
        if (loadingFinished) return;
        loadingFinished = true;
        if (loadInterval) window.clearInterval(loadInterval);
        updatePreloader(100);

        if (preloader) {
            preloader.classList.add('done');
            preloader.setAttribute('aria-hidden', 'true');
        }
        document.body.classList.add('loaded');
        window.setTimeout(() => {
            if (preloader) preloader.style.display = 'none';
        }, 550);

        if (CONFIG.prefersReducedMotion || typeof gsap === 'undefined' || !scrollAnimationsReady) {
            revealWithoutAnimations();
            return;
        }

        try {
            initEntranceAnimations();
        } catch (error) {
            revealWithoutAnimations();
        }
    }

    function startPreloader() {
        if (!preloader) {
            finishLoading();
            return;
        }

        loadInterval = window.setInterval(() => {
            loadProgress = Math.min(loadProgress + Math.random() * 12, 90);
            updatePreloader(loadProgress);
        }, 120);

        if (document.readyState === 'complete') {
            window.setTimeout(finishLoading, 250);
        } else {
            window.addEventListener('load', () => window.setTimeout(finishLoading, 250), { once: true });
        }
        window.setTimeout(finishLoading, 4000);
    }

    function destroyLenis() {
        if (lenisFrame) window.cancelAnimationFrame(lenisFrame);
        lenisFrame = null;
        if (lenis && typeof lenis.destroy === 'function') lenis.destroy();
        lenis = null;
    }

    function initLenis() {
        if (CONFIG.prefersReducedMotion || typeof Lenis === 'undefined') {
            document.documentElement.style.scrollBehavior = CONFIG.prefersReducedMotion ? 'auto' : 'smooth';
            return;
        }

        try {
            lenis = new Lenis({
                duration: 1.1,
                easing: value => Math.min(1, 1.001 - Math.pow(2, -10 * value)),
                orientation: 'vertical',
                gestureOrientation: 'vertical',
                smoothWheel: !CONFIG.isMobile,
                touchMultiplier: 1.5,
                infinite: false
            });
            lenis.on('scroll', () => {
                if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.update();
            });

            const raf = time => {
                if (!lenis) return;
                lenis.raf(time);
                lenisFrame = window.requestAnimationFrame(raf);
            };
            lenisFrame = window.requestAnimationFrame(raf);
        } catch (error) {
            lenis = null;
            document.documentElement.style.scrollBehavior = 'smooth';
        }
    }

    function scrollTo(target) {
        const destination = target === 0 ? 0 : (typeof target === 'string' ? document.querySelector(target) : target);
        if (!destination && destination !== 0) return;

        if (lenis) {
            lenis.scrollTo(destination, {
                offset: destination === 0 ? 0 : -80,
                duration: CONFIG.prefersReducedMotion ? 0 : 1.1
            });
            return;
        }

        const behavior = CONFIG.prefersReducedMotion ? 'auto' : 'smooth';
        if (destination === 0) {
            window.scrollTo({ top: 0, behavior });
            return;
        }
        const top = destination.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: Math.max(0, top), behavior });
    }

    function initCursor() {
        const cursor = document.getElementById('cursor');
        if (!cursor) return;
        if (!CONFIG.finePointer || CONFIG.prefersReducedMotion) {
            cursor.classList.add('hidden');
            return;
        }

        const dot = cursor.querySelector('.cursor-dot');
        const circle = cursor.querySelector('.cursor-circle');
        if (!dot || !circle) return;

        let mouseX = 0;
        let mouseY = 0;
        let circleX = 0;
        let circleY = 0;
        let frame = null;
        cursor.classList.add('hidden');

        const animate = () => {
            frame = null;
            if (document.hidden) return;
            circleX += (mouseX - circleX) * 0.15;
            circleY += (mouseY - circleY) * 0.15;
            circle.style.left = circleX + 'px';
            circle.style.top = circleY + 'px';
            start();
        };
        const start = () => {
            if (frame === null && !document.hidden) frame = window.requestAnimationFrame(animate);
        };

        document.addEventListener('mousemove', event => {
            mouseX = event.clientX;
            mouseY = event.clientY;
            dot.style.left = mouseX + 'px';
            dot.style.top = mouseY + 'px';
            cursor.classList.remove('hidden');
            start();
        }, { passive: true });

        document.querySelectorAll('a, button, [data-magnetic]').forEach(element => {
            element.addEventListener('mouseenter', () => cursor.classList.add('hover'));
            element.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
        });
        document.addEventListener('mouseleave', () => cursor.classList.add('hidden'));
        document.addEventListener('mouseenter', () => cursor.classList.remove('hidden'));
        document.addEventListener('visibilitychange', start);
        start();
    }

    function initMagnetic() {
        if (!CONFIG.finePointer || CONFIG.prefersReducedMotion) return;

        document.querySelectorAll('[data-magnetic]').forEach(element => {
            const strength = 0.25;
            element.addEventListener('mousemove', event => {
                const rect = element.getBoundingClientRect();
                const x = event.clientX - rect.left - rect.width / 2;
                const y = event.clientY - rect.top - rect.height / 2;
                element.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0)`;
            });
            element.addEventListener('mouseleave', () => {
                element.style.transform = 'translate3d(0, 0, 0)';
            });
        });
    }

    function initNavigation() {
        const navMenuBtn = document.getElementById('navMenuBtn');
        const mobileMenu = document.getElementById('mobileMenu');
        if (!navMenuBtn || !mobileMenu) return;

        const mobileLinks = document.querySelectorAll('.mobile-link');
        const navLinks = document.querySelectorAll('.nav-link');
        let menuOpen = false;
        const modifiedClick = event => event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
        const focusableElements = () => [navMenuBtn, ...mobileMenu.querySelectorAll('a[href], button:not([disabled])')]
            .filter(element => element.getClientRects().length > 0);

        const setMenuOpen = (open, returnFocus = false) => {
            if (menuOpen === open) return;
            menuOpen = open;
            if (!open && mobileMenu.contains(document.activeElement)) document.activeElement.blur();

            mobileMenu.classList.toggle('open', open);
            navMenuBtn.classList.toggle('open', open);
            navMenuBtn.setAttribute('aria-expanded', String(open));
            navMenuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            mobileMenu.setAttribute('aria-hidden', String(!open));
            document.body.style.overflow = open ? 'hidden' : '';

            if (lenis) {
                if (open) lenis.stop();
                else lenis.start();
            }

            if (open) {
                const firstLink = mobileMenu.querySelector('a[href], button');
                if (firstLink) window.setTimeout(() => firstLink.focus(), 120);
            } else if (returnFocus) {
                navMenuBtn.focus();
            }
        };

        navMenuBtn.addEventListener('click', () => setMenuOpen(!menuOpen, menuOpen));
        document.addEventListener('keydown', event => {
            if (!menuOpen) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                setMenuOpen(false, true);
                return;
            }
            if (event.key !== 'Tab') return;

            const focusable = focusableElements();
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        });

        mobileLinks.forEach(link => {
            link.addEventListener('click', event => {
                if (modifiedClick(event)) return;
                event.preventDefault();
                const target = link.getAttribute('href');
                setMenuOpen(false);
                window.setTimeout(() => scrollTo(target), CONFIG.prefersReducedMotion ? 0 : 300);
            });
        });

        navLinks.forEach(link => {
            link.addEventListener('click', event => {
                if (modifiedClick(event)) return;
                event.preventDefault();
                scrollTo(link.getAttribute('href'));
            });
        });

        const navLogo = document.querySelector('.nav-logo');
        if (navLogo) {
            navLogo.addEventListener('click', event => {
                if (modifiedClick(event)) return;
                event.preventDefault();
                scrollTo(0);
            });
        }

        document.querySelectorAll('.project-link').forEach(link => {
            link.addEventListener('click', event => {
                if (modifiedClick(event)) return;
                event.preventDefault();
                scrollTo('#contact');
            });
        });

        window.addEventListener('resize', () => {
            if (menuOpen && window.innerWidth > 768) setMenuOpen(false);
        }, { passive: true });
    }

    const threeState = {
        container: null,
        scene: null,
        camera: null,
        renderer: null,
        group: null,
        outer: null,
        core: null,
        shell: null,
        rings: [],
        particles: null,
        frameId: null,
        resizeFrame: null,
        resizeObserver: null,
        intersectionObserver: null,
        pointerX: 0,
        pointerY: 0,
        visible: true,
        destroyed: false,
        handlers: {}
    };

    function createHeroParticles(scene) {
        const count = CONFIG.isMobile ? 450 : 1200;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const lime = new THREE.Color(0xccff00);
        const white = new THREE.Color(0xf0ede6);

        for (let index = 0; index < count; index += 1) {
            const radius = 3 + Math.random() * 8;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[index * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[index * 3 + 2] = radius * Math.cos(phi);
            const color = Math.random() > 0.86 ? lime : white;
            colors[index * 3] = color.r;
            colors[index * 3 + 1] = color.g;
            colors[index * 3 + 2] = color.b;
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        const material = new THREE.PointsMaterial({
            size: CONFIG.isMobile ? 0.035 : 0.025,
            vertexColors: true,
            transparent: true,
            opacity: 0.55,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        const points = new THREE.Points(geometry, material);
        scene.add(points);
        return points;
    }

    function resizeHero() {
        const state = threeState;
        if (state.destroyed || !state.renderer || !state.container || !state.camera) return;
        const width = state.container.clientWidth;
        const height = state.container.clientHeight;
        if (!width || !height) return;

        state.camera.aspect = width / height;
        state.camera.position.z = width < 600 ? 7.2 : 6;
        state.camera.updateProjectionMatrix();
        state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 600 ? 1.5 : 2));
        state.renderer.setSize(width, height);
        if (CONFIG.prefersReducedMotion && state.scene) state.renderer.render(state.scene, state.camera);
    }

    function scheduleHeroResize() {
        const state = threeState;
        if (state.destroyed) return;
        if (state.resizeFrame) window.cancelAnimationFrame(state.resizeFrame);
        state.resizeFrame = window.requestAnimationFrame(() => {
            state.resizeFrame = null;
            resizeHero();
        });
    }

    function startHeroAnimation() {
        const state = threeState;
        if (state.destroyed || !state.renderer || state.frameId !== null || document.hidden || !state.visible) return;
        state.frameId = window.requestAnimationFrame(animateHero);
    }

    function animateHero(time) {
        const state = threeState;
        if (state.destroyed || !state.renderer) return;
        state.frameId = null;
        if (document.hidden || !state.visible) return;

        const elapsed = time * 0.001;
        const group = state.group;
        if (group) {
            group.rotation.y += (elapsed * 0.12 + state.pointerX * 0.45 - group.rotation.y) * 0.045;
            group.rotation.x += (elapsed * 0.06 + state.pointerY * 0.35 - group.rotation.x) * 0.045;
            group.rotation.z = Math.sin(elapsed * 0.25) * 0.06;
            group.position.y = Math.sin(elapsed * 0.7) * 0.12;
            group.position.x = state.pointerX * 0.12;
        }
        if (state.outer) state.outer.rotation.z = elapsed * 0.08;
        if (state.core) {
            state.core.rotation.y = -elapsed * 0.22;
            state.core.rotation.x = elapsed * 0.12;
        }
        if (state.shell) {
            state.shell.rotation.y = elapsed * 0.04;
            state.shell.rotation.z = -elapsed * 0.03;
        }
        state.rings.forEach((ring, index) => {
            ring.rotation.z = elapsed * (index ? -0.08 : 0.1);
            ring.rotation.y = elapsed * (index ? -0.06 : 0.08) + index * 0.5;
        });
        if (state.particles) state.particles.rotation.y = elapsed * 0.015;
        try {
            state.renderer.render(state.scene, state.camera);
        } catch (error) {
            destroyThreeJS();
            if (state.container) state.container.style.display = 'none';
            return;
        }
        state.frameId = window.requestAnimationFrame(animateHero);
    }

    function destroyThreeJS() {
        const state = threeState;
        state.destroyed = true;
        if (state.frameId) window.cancelAnimationFrame(state.frameId);
        if (state.resizeFrame) window.cancelAnimationFrame(state.resizeFrame);
        if (state.resizeObserver) state.resizeObserver.disconnect();
        if (state.intersectionObserver) state.intersectionObserver.disconnect();
        if (state.handlers.pointer) document.removeEventListener('mousemove', state.handlers.pointer);
        if (state.handlers.resize) window.removeEventListener('resize', state.handlers.resize);
        if (state.handlers.visibility) document.removeEventListener('visibilitychange', state.handlers.visibility);

        if (state.scene) {
            state.scene.traverse(object => {
                if (object.geometry) object.geometry.dispose();
                if (object.material) {
                    const materials = Array.isArray(object.material) ? object.material : [object.material];
                    materials.forEach(material => material.dispose());
                }
            });
        }
        if (state.renderer) {
            const canvas = state.renderer.domElement;
            state.renderer.dispose();
            if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
        }

        state.scene = null;
        state.camera = null;
        state.renderer = null;
        state.group = null;
        state.outer = null;
        state.core = null;
        state.shell = null;
        state.rings = [];
        state.particles = null;
        state.frameId = null;
        state.resizeFrame = null;
        state.resizeObserver = null;
        state.intersectionObserver = null;
        state.handlers = {};
    }

    function initThreeJS() {
        const container = document.getElementById('heroCanvas');
        if (!container) return;
        if (!CONFIG.hasWebGL || typeof THREE === 'undefined') {
            container.style.display = 'none';
            return;
        }

        threeState.container = container;
        threeState.destroyed = false;

        try {
            const width = container.clientWidth;
            const height = container.clientHeight;
            if (!width || !height) return;

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
            camera.position.z = width < 600 ? 7.2 : 6;
            const renderer = new THREE.WebGLRenderer({
                alpha: true,
                antialias: !CONFIG.isMobile,
                powerPreference: 'high-performance'
            });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, CONFIG.isMobile ? 1.5 : 2));
            renderer.setSize(width, height);
            renderer.setClearColor(0x000000, 0);
            renderer.domElement.setAttribute('aria-hidden', 'true');
            container.appendChild(renderer.domElement);

            threeState.scene = scene;
            threeState.camera = camera;
            threeState.renderer = renderer;

            const group = new THREE.Group();
            scene.add(group);
            threeState.group = group;

            const addMesh = (geometry, material) => {
                const mesh = new THREE.Mesh(geometry, material);
                group.add(mesh);
                return mesh;
            };
            const wireMaterial = (color, opacity) => new THREE.MeshBasicMaterial({
                color,
                wireframe: true,
                transparent: true,
                opacity,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            });

            threeState.outer = addMesh(
                new THREE.IcosahedronGeometry(1.45, CONFIG.isMobile ? 1 : 2),
                wireMaterial(0xccff00, 0.58)
            );
            threeState.core = addMesh(
                new THREE.IcosahedronGeometry(0.72, 1),
                wireMaterial(0xf0ede6, 0.28)
            );
            threeState.shell = addMesh(
                new THREE.IcosahedronGeometry(1.9, 1),
                wireMaterial(0xf0ede6, 0.09)
            );

            const ringMaterial = (color, opacity) => new THREE.MeshBasicMaterial({
                color,
                transparent: true,
                opacity,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            });
            const ringOne = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.008, 6, 128), ringMaterial(0xccff00, 0.42));
            ringOne.rotation.x = Math.PI / 2.6;
            ringOne.rotation.y = 0.4;
            const ringTwo = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.006, 6, 128), ringMaterial(0xf0ede6, 0.18));
            ringTwo.rotation.x = -Math.PI / 3;
            group.add(ringOne, ringTwo);
            threeState.rings = [ringOne, ringTwo];
            threeState.particles = createHeroParticles(scene);

            if (CONFIG.prefersReducedMotion) {
                threeState.handlers.resize = scheduleHeroResize;
                window.addEventListener('resize', threeState.handlers.resize, { passive: true });
                resizeHero();
                renderer.render(scene, camera);
                return;
            }

            threeState.handlers.pointer = event => {
                const rect = container.getBoundingClientRect();
                if (!rect.width || !rect.height) return;
                threeState.pointerX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
                threeState.pointerY = Math.max(-1, Math.min(1, -((event.clientY - rect.top) / rect.height) * 2 + 1));
            };
            document.addEventListener('mousemove', threeState.handlers.pointer, { passive: true });
            threeState.handlers.resize = scheduleHeroResize;
            window.addEventListener('resize', threeState.handlers.resize, { passive: true });

            if (typeof ResizeObserver !== 'undefined') {
                threeState.resizeObserver = new ResizeObserver(scheduleHeroResize);
                threeState.resizeObserver.observe(container);
            }
            if (typeof IntersectionObserver !== 'undefined') {
                threeState.intersectionObserver = new IntersectionObserver(entries => {
                    threeState.visible = entries[0].isIntersecting;
                    if (threeState.visible) {
                        startHeroAnimation();
                    } else if (threeState.frameId) {
                        window.cancelAnimationFrame(threeState.frameId);
                        threeState.frameId = null;
                    }
                }, { threshold: 0.05 });
                threeState.intersectionObserver.observe(container);
            }
            threeState.handlers.visibility = () => {
                if (document.hidden) {
                    if (threeState.frameId) window.cancelAnimationFrame(threeState.frameId);
                    threeState.frameId = null;
                } else {
                    startHeroAnimation();
                }
            };
            document.addEventListener('visibilitychange', threeState.handlers.visibility);
            startHeroAnimation();
        } catch (error) {
            destroyThreeJS();
            container.style.display = 'none';
        }
    }

    function initScrollAnimations() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined' || CONFIG.prefersReducedMotion) return;

        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.config({ ignoreMobileResize: true });
        gsap.set('.contact-email', { y: 20 });

        gsap.utils.toArray('.section-header').forEach(header => {
            gsap.fromTo(header, { y: 50, opacity: 0 }, {
                y: 0,
                opacity: 1,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: { trigger: header, start: 'top 85%', once: true }
            });
        });

        gsap.utils.toArray('.project').forEach((project, index) => {
            gsap.fromTo(project, { y: 80, opacity: 0 }, {
                y: 0,
                opacity: 1,
                duration: 1.2,
                delay: (index % 2) * 0.1,
                ease: 'power3.out',
                scrollTrigger: { trigger: project, start: 'top 85%', once: true }
            });
            const visual = project.querySelector('.project-visual');
            if (visual) {
                gsap.to(visual, {
                    y: -30,
                    ease: 'none',
                    scrollTrigger: { trigger: project, start: 'top bottom', end: 'bottom top', scrub: true }
                });
            }
        });

        gsap.utils.toArray('.service').forEach((service, index) => {
            gsap.fromTo(service, { x: -30, opacity: 0 }, {
                x: 0,
                opacity: 1,
                duration: 0.8,
                delay: index * 0.05,
                ease: 'power2.out',
                scrollTrigger: { trigger: service, start: 'top 85%', once: true }
            });
        });

        gsap.fromTo('.about-lead', { y: 40, opacity: 0 }, {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.about-text', start: 'top 80%', once: true }
        });
        gsap.fromTo('.about-body', { y: 30, opacity: 0 }, {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power2.out',
            scrollTrigger: { trigger: '.about-text', start: 'top 80%', once: true }
        });

        gsap.utils.toArray('.stat').forEach((stat, index) => {
            const numberElement = stat.querySelector('.stat-number');
            const target = Number(numberElement.dataset.count) || 0;
            const counter = { value: 0 };
            numberElement.textContent = '0';
            gsap.to(counter, {
                value: target,
                duration: 2,
                delay: index * 0.1,
                ease: 'power2.out',
                scrollTrigger: { trigger: stat, start: 'top 85%', once: true },
                onUpdate: () => {
                    numberElement.textContent = Math.round(counter.value);
                }
            });
            gsap.fromTo(stat, { y: 30, opacity: 0 }, {
                y: 0,
                opacity: 1,
                duration: 0.8,
                delay: index * 0.1,
                ease: 'power2.out',
                scrollTrigger: { trigger: stat, start: 'top 85%', once: true }
            });
        });

        gsap.fromTo('.about-visual-inner', { clipPath: 'inset(0 100% 0 0)' }, {
            clipPath: 'inset(0 0% 0 0)',
            duration: 1.2,
            ease: 'power4.inOut',
            scrollTrigger: { trigger: '.about-visual', start: 'top 85%', once: true }
        });

        gsap.fromTo('.contact-kicker', { y: 20, opacity: 0 }, {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
            scrollTrigger: { trigger: '.contact', start: 'top 70%', once: true }
        });
        gsap.to('.contact-line-inner', {
            y: 0,
            duration: 1.2,
            stagger: 0.15,
            ease: 'power4.out',
            scrollTrigger: { trigger: '.contact-title', start: 'top 80%', once: true }
        });
        gsap.to('.contact-email', {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: 0.4,
            ease: 'power2.out',
            scrollTrigger: { trigger: '.contact-email', start: 'top 90%', once: true }
        });
        gsap.to('.contact-footer', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
            scrollTrigger: { trigger: '.contact-footer', start: 'top 95%', once: true }
        });
        gsap.to('.contact-bg', {
            scale: 1.5,
            opacity: 0.3,
            ease: 'none',
            scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom top', scrub: true }
        });

        const marquee = document.querySelector('.marquee-track');
        if (marquee) {
            ScrollTrigger.create({
                trigger: '.marquee',
                start: 'top bottom',
                end: 'bottom top',
                onUpdate: self => {
                    const speed = 1 + Math.min(Math.abs(self.getVelocity()) * 0.005, 2);
                    marquee.style.animationDuration = (30 / speed) + 's';
                }
            });
        }

        scrollAnimationsReady = true;
        ScrollTrigger.refresh();
        window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
        }
    }

    function checkLibraryFallbacks() {
        if (CONFIG.prefersReducedMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined' || !scrollAnimationsReady) {
            revealWithoutAnimations();
        }
        if (typeof THREE === 'undefined' || !CONFIG.hasWebGL) {
            const canvas = document.getElementById('heroCanvas');
            if (canvas) canvas.style.display = 'none';
        }
        if (typeof Lenis === 'undefined' || CONFIG.prefersReducedMotion) {
            document.documentElement.style.scrollBehavior = CONFIG.prefersReducedMotion ? 'auto' : 'smooth';
        }
    }

    function init() {
        initLenis();
        initCursor();
        initMagnetic();
        initNavigation();
        initThreeJS();
        try {
            initScrollAnimations();
        } catch (error) {
            scrollAnimationsReady = false;
        }
        checkLibraryFallbacks();
        startPreloader();
        window.addEventListener('pagehide', event => {
            if (!event.persisted) {
                destroyThreeJS();
                destroyLenis();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
