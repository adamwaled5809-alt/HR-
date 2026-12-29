/* =====================================================
   NOIR STUDIO — Main JavaScript
   Three.js + GSAP + Lenis
   ===================================================== */

(function () {
    'use strict';

    // =================================================
    // Configuration
    // =================================================

    const CONFIG = {
        isMobile: window.innerWidth <= 768,
        prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        hasWebGL: true
    };

    // Check WebGL support
    try {
        const canvas = document.createElement('canvas');
        CONFIG.hasWebGL = !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
    } catch (e) {
        CONFIG.hasWebGL = false;
    }

    // =================================================
    // Preloader
    // =================================================

    const preloader = document.getElementById('preloader');
    const preloaderBar = document.getElementById('preloaderBar');
    const preloaderPercent = document.getElementById('preloaderPercent');

    let loadProgress = 0;

    function updatePreloader(progress) {
        loadProgress = progress;
        preloaderBar.style.width = progress + '%';
        preloaderPercent.textContent = Math.round(progress) + '%';
    }

    // Simulate loading progress
    const loadInterval = setInterval(() => {
        loadProgress += Math.random() * 15;
        if (loadProgress >= 100) {
            loadProgress = 100;
            clearInterval(loadInterval);
            setTimeout(finishLoading, 400);
        }
        updatePreloader(loadProgress);
    }, 100);

    function finishLoading() {
        updatePreloader(100);
        preloader.classList.add('done');
        document.body.classList.add('loaded');

        setTimeout(() => {
            preloader.style.display = 'none';
        }, 600);

        // Trigger entrance animations
        initEntranceAnimations();
    }

    // =================================================
    // Lenis Smooth Scroll
    // =================================================

    let lenis = null;

    function initLenis() {
        if (typeof Lenis === 'undefined') return;

        lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            direction: 'vertical',
            gestureDirection: 'vertical',
            smooth: true,
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 2,
            infinite: false
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        // Integrate with GSAP ScrollTrigger
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            lenis.on('scroll', ScrollTrigger.update);
            gsap.ticker.add((time) => {
                lenis.raf(time * 1000);
            });
            gsap.ticker.lagSmoothing(0);
        }
    }

    function scrollTo(target) {
        if (lenis) {
            lenis.scrollTo(target, { offset: -80 });
        } else {
            const el = typeof target === 'string' ? document.querySelector(target) : target;
            if (el) el.scrollIntoView({ behavior: 'smooth' });
        }
    }

    // =================================================
    // Custom Cursor
    // =================================================

    function initCursor() {
        if (CONFIG.isMobile) return;

        const cursor = document.getElementById('cursor');
        const dot = cursor.querySelector('.cursor-dot');
        const circle = cursor.querySelector('.cursor-circle');

        let mouseX = 0, mouseY = 0;
        let circleX = 0, circleY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            dot.style.left = mouseX + 'px';
            dot.style.top = mouseY + 'px';
            cursor.classList.remove('hidden');
        });

        function animateCircle() {
            circleX += (mouseX - circleX) * 0.15;
            circleY += (mouseY - circleY) * 0.15;
            circle.style.left = circleX + 'px';
            circle.style.top = circleY + 'px';
            requestAnimationFrame(animateCircle);
        }
        animateCircle();

        // Hover states
        const hoverElements = document.querySelectorAll('a, button, [data-magnetic]');
        hoverElements.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
        });

        // Hide cursor when leaving window
        document.addEventListener('mouseleave', () => cursor.classList.add('hidden'));
        document.addEventListener('mouseenter', () => cursor.classList.remove('hidden'));
    }

    // =================================================
    // Magnetic Buttons
    // =================================================

    function initMagnetic() {
        if (CONFIG.isMobile || CONFIG.prefersReducedMotion) return;

        const magneticElements = document.querySelectorAll('[data-magnetic]');

        magneticElements.forEach(el => {
            const strength = 0.3;

            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
            });

            el.addEventListener('mouseleave', () => {
                el.style.transform = 'translate(0, 0)';
            });
        });
    }

    // =================================================
    // Navigation
    // =================================================

    function initNavigation() {
        const navMenuBtn = document.getElementById('navMenuBtn');
        const mobileMenu = document.getElementById('mobileMenu');
        const mobileLinks = document.querySelectorAll('.mobile-link');
        const navLinks = document.querySelectorAll('.nav-link');

        // Mobile menu toggle
        navMenuBtn.addEventListener('click', () => {
            const isOpen = mobileMenu.classList.toggle('open');
            navMenuBtn.classList.toggle('open', isOpen);
            document.body.style.overflow = isOpen ? 'hidden' : '';
        });

        // Close mobile menu on link click
        mobileLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = link.getAttribute('href');
                mobileMenu.classList.remove('open');
                navMenuBtn.classList.remove('open');
                document.body.style.overflow = '';
                setTimeout(() => scrollTo(target), 300);
            });
        });

        // Smooth scroll for nav links
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = link.getAttribute('href');
                if (target === '#') {
                    scrollTo(0);
                } else {
                    scrollTo(target);
                }
            });
        });

        // Nav logo scroll to top
        document.querySelector('.nav-logo').addEventListener('click', (e) => {
            e.preventDefault();
            scrollTo(0);
        });
    }

    // =================================================
    // Three.js Hero Scene
    // =================================================

    let scene, camera, renderer, geometry, material, mesh;
    let mouseX = 0, mouseY = 0;
    let targetRotationX = 0, targetRotationY = 0;

    function initThreeJS() {
        const container = document.getElementById('heroCanvas');
        if (!container || !CONFIG.hasWebGL || typeof THREE === 'undefined') return;

        const width = container.offsetWidth;
        const height = container.offsetHeight;

        // Scene
        scene = new THREE.Scene();

        // Camera
        camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        camera.position.z = 5;

        // Renderer
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !CONFIG.isMobile });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, CONFIG.isMobile ? 1.5 : 2));
        container.appendChild(renderer.domElement);

        // Geometry — Icosahedron with wireframe
        geometry = new THREE.IcosahedronGeometry(1.5, 1);

        // Material
        material = new THREE.MeshBasicMaterial({
            color: 0xccff00,
            wireframe: true,
            transparent: true,
            opacity: 0.4
        });

        mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);

        // Inner solid mesh for depth
        const innerGeometry = new THREE.IcosahedronGeometry(0.8, 0);
        const innerMaterial = new THREE.MeshBasicMaterial({
            color: 0xf0ede6,
            wireframe: true,
            transparent: true,
            opacity: 0.15
        });
        const innerMesh = new THREE.Mesh(innerGeometry, innerMaterial);
        scene.add(innerMesh);
        mesh.userData.inner = innerMesh;

        // Points particles
        createParticles();

        // Mouse tracking
        document.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
            targetRotationY = mouseX * 0.3;
            targetRotationX = mouseY * 0.3;
        });

        // Resize
        window.addEventListener('resize', onWindowResize);

        // Animation loop
        animate();
    }

    let particles;

    function createParticles() {
        const particlesGeometry = new THREE.BufferGeometry();
        const particlesCount = CONFIG.isMobile ? 500 : 1500;
        const posArray = new Float32Array(particlesCount * 3);

        for (let i = 0; i < particlesCount * 3; i++) {
            posArray[i] = (Math.random() - 0.5) * 20;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

        const particlesMaterial = new THREE.PointsMaterial({
            color: 0xf0ede6,
            size: 0.02,
            transparent: true,
            opacity: 0.5
        });

        particles = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particles);
    }

    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);

        const elapsedTime = clock.getElapsedTime();

        if (mesh) {
            // Smooth rotation toward mouse
            mesh.rotation.y += (targetRotationY - mesh.rotation.y) * 0.05;
            mesh.rotation.x += (targetRotationX - mesh.rotation.x) * 0.05;

            // Idle rotation
            mesh.rotation.z = elapsedTime * 0.1;

            // Floating animation
            mesh.position.y = Math.sin(elapsedTime * 0.5) * 0.2;

            // Inner mesh counter-rotation
            if (mesh.userData.inner) {
                mesh.userData.inner.rotation.y = -elapsedTime * 0.2;
                mesh.userData.inner.rotation.x = elapsedTime * 0.15;
            }
        }

        if (particles) {
            particles.rotation.y = elapsedTime * 0.02;
        }

        renderer.render(scene, camera);
    }

    function onWindowResize() {
        if (!container) return;
        const width = container.offsetWidth;
        const height = container.offsetHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    }

    // =================================================
    // GSAP Entrance Animations
    // =================================================

    function initEntranceAnimations() {
        if (typeof gsap === 'undefined') return;

        const tl = gsap.timeline();

        // Hero title lines
        tl.to('.hero-line-inner', {
            y: 0,
            duration: 1.2,
            stagger: 0.15,
            ease: 'power4.out'
        })
        .to('.hero-sub', {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out'
        }, '-=0.6')
        .to('.hero-meta', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out'
        }, '-=0.4')
        .to('.scroll-indicator', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out'
        }, '-=0.4');

        // Set initial states
        gsap.set('.hero-sub', { y: 20 });
        gsap.set('.hero-meta', { y: 20 });
        gsap.set('.scroll-indicator', { y: 20 });
    }

    // =================================================
    // GSAP ScrollTrigger Animations
    // =================================================

    function initScrollAnimations() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

        gsap.registerPlugin(ScrollTrigger);

        // Section headers reveal
        gsap.utils.toArray('.section-header').forEach(header => {
            gsap.from(header, {
                scrollTrigger: {
                    trigger: header,
                    start: 'top 85%',
                    once: true
                },
                y: 50,
                opacity: 0,
                duration: 1,
                ease: 'power3.out'
            });
        });

        // Project cards reveal
        gsap.utils.toArray('.project').forEach((project, i) => {
            gsap.from(project, {
                scrollTrigger: {
                    trigger: project,
                    start: 'top 85%',
                    once: true
                },
                y: 80,
                opacity: 0,
                duration: 1.2,
                delay: (i % 2) * 0.1,
                ease: 'power3.out'
            });

            // Parallax on project visuals
            const visual = project.querySelector('.project-visual');
            gsap.to(visual, {
                scrollTrigger: {
                    trigger: project,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true
                },
                y: -30,
                ease: 'none'
            });
        });

        // Service items reveal
        gsap.utils.toArray('.service').forEach((service, i) => {
            gsap.from(service, {
                scrollTrigger: {
                    trigger: service,
                    start: 'top 85%',
                    once: true
                },
                x: -30,
                opacity: 0,
                duration: 0.8,
                delay: i * 0.05,
                ease: 'power2.out'
            });
        });

        // About text reveal
        gsap.from('.about-lead', {
            scrollTrigger: {
                trigger: '.about-text',
                start: 'top 80%',
                once: true
            },
            y: 40,
            opacity: 0,
            duration: 1,
            ease: 'power3.out'
        });

        gsap.from('.about-body', {
            scrollTrigger: {
                trigger: '.about-text',
                start: 'top 80%',
                once: true
            },
            y: 30,
            opacity: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power2.out'
        });

        // Stats count up
        gsap.utils.toArray('.stat').forEach((stat, i) => {
            const numberEl = stat.querySelector('.stat-number');
            const target = parseInt(numberEl.dataset.count, 10);
            const obj = { val: 0 };

            gsap.to(obj, {
                scrollTrigger: {
                    trigger: stat,
                    start: 'top 85%',
                    once: true
                },
                val: target,
                duration: 2,
                delay: i * 0.1,
                ease: 'power2.out',
                onUpdate: () => {
                    numberEl.textContent = Math.round(obj.val);
                }
            });

            gsap.from(stat, {
                scrollTrigger: {
                    trigger: stat,
                    start: 'top 85%',
                    once: true
                },
                y: 30,
                opacity: 0,
                duration: 0.8,
                delay: i * 0.1,
                ease: 'power2.out'
            });
        });

        // About visual reveal
        gsap.from('.about-visual-inner', {
            scrollTrigger: {
                trigger: '.about-visual',
                start: 'top 85%',
                once: true
            },
            clipPath: 'inset(0 100% 0 0)',
            duration: 1.2,
            ease: 'power4.inOut'
        });

        // Contact animations
        gsap.from('.contact-kicker', {
            scrollTrigger: {
                trigger: '.contact',
                start: 'top 70%',
                once: true
            },
            y: 20,
            opacity: 0,
            duration: 0.8,
            ease: 'power2.out'
        });

        gsap.to('.contact-line-inner', {
            scrollTrigger: {
                trigger: '.contact-title',
                start: 'top 80%',
                once: true
            },
            y: 0,
            duration: 1.2,
            stagger: 0.15,
            ease: 'power4.out'
        });

        gsap.to('.contact-email', {
            scrollTrigger: {
                trigger: '.contact-email',
                start: 'top 90%',
                once: true
            },
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: 0.4,
            ease: 'power2.out'
        });

        gsap.set('.contact-email', { y: 20 });

        gsap.to('.contact-footer', {
            scrollTrigger: {
                trigger: '.contact-footer',
                start: 'top 95%',
                once: true
            },
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out'
        });

        // Contact background parallax
        gsap.to('.contact-bg', {
            scrollTrigger: {
                trigger: '.contact',
                start: 'top bottom',
                end: 'bottom top',
                scrub: true
            },
            scale: 1.5,
            opacity: 0.3,
            ease: 'none'
        });

        // Marquee speed on scroll
        const marquee = document.querySelector('.marquee-track');
        if (marquee) {
            gsap.to(marquee, {
                scrollTrigger: {
                    trigger: '.marquee',
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true,
                    onUpdate: (self) => {
                        const speed = 1 + Math.abs(self.getVelocity()) * 0.01;
                        marquee.style.animationDuration = (30 / speed) + 's';
                    }
                }
            });
        }
    }

    // =================================================
    // Fallbacks for CDN failures
    // =================================================

    function checkLibraryFallbacks() {
        // If GSAP fails, show content without animations
        if (typeof gsap === 'undefined') {
            document.querySelectorAll('.hero-line-inner, .contact-line-inner').forEach(el => {
                el.style.transform = 'translateY(0)';
            });
            document.querySelectorAll('.hero-sub, .hero-meta, .scroll-indicator, .contact-kicker, .contact-email, .contact-footer').forEach(el => {
                el.style.opacity = '1';
                el.style.transform = 'none';
            });
        }

        // If Three.js fails, hide canvas
        if (typeof THREE === 'undefined' || !CONFIG.hasWebGL) {
            const canvas = document.getElementById('heroCanvas');
            if (canvas) canvas.style.display = 'none';
        }

        // If Lenis fails, use native scroll
        if (typeof Lenis === 'undefined') {
            document.documentElement.style.scrollBehavior = 'smooth';
        }
    }

    // =================================================
    // Initialize
    // =================================================

    function init() {
        initLenis();
        initCursor();
        initMagnetic();
        initNavigation();
        initThreeJS();
        initScrollAnimations();
        checkLibraryFallbacks();

        // Refresh ScrollTrigger after everything loads
        if (typeof ScrollTrigger !== 'undefined') {
            window.addEventListener('load', () => {
                ScrollTrigger.refresh();
            });
        }
    }

    // Wait for DOM and libraries
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Re-check after window load in case scripts load late
    window.addEventListener('load', () => {
        setTimeout(checkLibraryFallbacks, 100);
    });

})();
