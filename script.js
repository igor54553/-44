// ============================================
// PRELOADER
// ============================================

class Preloader {
    constructor() {
        this.preloader = document.getElementById('preloader');
        this.init();
    }

    init() {
        window.addEventListener('load', () => {
            setTimeout(() => {
                this.preloader.classList.add('hidden');
                setTimeout(() => {
                    this.preloader.style.display = 'none';
                }, 600);
            }, 2000);
        });
    }
}

// ============================================
// NAVIGATION
// ============================================

class Navigation {
    constructor() {
        this.nav = document.getElementById('mainNav');
        this.toggle = document.getElementById('navToggle');
        this.links = document.querySelectorAll('.nav-link');
        this.init();
    }

    init() {
        // Scroll effect with throttling for better performance
        const handleScroll = throttle(() => {
            if (window.pageYOffset > 50) {
                this.nav.classList.add('scrolled');
            } else {
                this.nav.classList.remove('scrolled');
            }
        }, 100);

        window.addEventListener('scroll', handleScroll, { passive: true });

        // Mobile menu toggle
        if (this.toggle) {
            const menu = document.querySelector('.nav-menu');
            const toggleMenu = () => {
                const isActive = menu?.classList.contains('active');
                menu?.classList.toggle('active');
                this.toggle?.classList.toggle('active');
                
                // Prevent body scroll when menu is open
                if (menu?.classList.contains('active')) {
                    document.body.style.overflow = 'hidden';
                    document.body.style.position = 'fixed';
                    document.body.style.width = '100%';
                } else {
                    document.body.style.overflow = '';
                    document.body.style.position = '';
                    document.body.style.width = '';
                }
            };

            // Support both click and touch events
            this.toggle.addEventListener('click', toggleMenu);
            this.toggle.addEventListener('touchend', (e) => {
                e.preventDefault();
                toggleMenu();
            });

            // Close menu when clicking on overlay
            if (menu) {
                menu.addEventListener('click', (e) => {
                    if (e.target === menu || e.target.closest('.nav-link')) {
                        toggleMenu();
                    }
                });

                // Close menu when clicking outside (with touch support)
                const closeOnOutside = (e) => {
                    if (menu.classList.contains('active') && 
                        !menu.contains(e.target) && 
                        !this.toggle.contains(e.target)) {
                        toggleMenu();
                    }
                };
                
                document.addEventListener('click', closeOnOutside);
                document.addEventListener('touchend', closeOnOutside);
            }
        }

        // Active link
        this.links.forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href.startsWith('#')) {
                    e.preventDefault();
                    
                    // Remove active class from all links
                    this.links.forEach(l => l.classList.remove('active'));
                    // Add active class to clicked link
                    link.classList.add('active');
                    
                    // Scroll to section
                    const target = document.querySelector(href);
                    if (target) {
                        const offsetTop = target.offsetTop - 100;
                        window.scrollTo({
                            top: offsetTop,
                            behavior: 'smooth'
                        });
                    }
                    
                    // Close mobile menu
                    const menu = document.querySelector('.nav-menu');
                    if (menu && menu.classList.contains('active')) {
                        menu.classList.remove('active');
                        if (this.toggle) {
                            this.toggle.classList.remove('active');
                        }
                        document.body.style.overflow = '';
                    }
                }
            });
        });

        // Update active link on scroll with throttling
        const updateActiveLink = throttle(() => {
            const sections = document.querySelectorAll('section[id]');
            const scrollPos = window.pageYOffset + 150;

            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.offsetHeight;
                const sectionId = section.getAttribute('id');

                if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                    this.links.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${sectionId}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, 150);

        window.addEventListener('scroll', updateActiveLink, { passive: true });
    }
}

// ============================================
// SCROLL ANIMATIONS
// ============================================

class ScrollAnimations {
    constructor() {
        this.init();
    }

    init() {
        // Service cards
        const serviceCards = document.querySelectorAll('.service-card');
        this.createObserver(serviceCards, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        }, (entry) => {
            entry.target.classList.add('visible');
        }, 100);

        // Portfolio items
        const portfolioItems = document.querySelectorAll('.portfolio-item');
        this.createObserver(portfolioItems, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        }, (entry) => {
            entry.target.classList.add('visible');
        }, 150);

        // About sections
        const aboutText = document.querySelector('.about-text');
        const aboutImage = document.querySelector('.about-image');
        
        if (aboutText) {
            this.createObserver([aboutText], {
                threshold: 0.3,
                rootMargin: '0px 0px -100px 0px'
            }, (entry) => {
                entry.target.classList.add('visible');
            });
        }

        if (aboutImage) {
            this.createObserver([aboutImage], {
                threshold: 0.3,
                rootMargin: '0px 0px -100px 0px'
            }, (entry) => {
                entry.target.classList.add('visible');
            });
        }
    }

    createObserver(elements, options, callback, staggerDelay = 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        callback(entry);
                    }, index * staggerDelay);
                    observer.unobserve(entry.target);
                }
            });
        }, options);

        elements.forEach(element => observer.observe(element));
    }
}

// ============================================
// COUNTERS
// ============================================

class Counters {
    constructor() {
        this.init();
    }

    init() {
        const counters = document.querySelectorAll('[data-count]');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(counter => observer.observe(counter));
    }

    animateCounter(element) {
        const target = parseInt(element.getAttribute('data-count'));
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = target + (target === 100 ? '%' : target === 500 ? '+' : '');
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current) + (target === 100 ? '%' : target === 500 ? '+' : '');
            }
        }, 16);
    }
}

// ============================================
// FORM HANDLER
// ============================================

class FormHandler {
    constructor() {
        this.form = document.getElementById('contactForm');
        this.init();
    }

    init() {
        if (!this.form) return;

        // Form field animations
        const fields = this.form.querySelectorAll('input, textarea');
        fields.forEach(field => {
            field.addEventListener('focus', () => {
                field.parentElement.classList.add('focused');
            });

            field.addEventListener('blur', () => {
                if (!field.value) {
                    field.parentElement.classList.remove('focused');
                }
            });

            if (field.value) {
                field.parentElement.classList.add('focused');
            }
        });

        // Form submission
        this.form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleSubmit();
        });
    }

    async handleSubmit() {
        const submitButton = this.form.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;

        // Animation
        submitButton.textContent = 'Відправляємо...';
        submitButton.disabled = true;

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Success
        submitButton.textContent = 'Відправлено! ✓';
        submitButton.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';

        // Reset
        setTimeout(() => {
            this.form.reset();
            submitButton.textContent = originalText;
            submitButton.style.background = '';
            submitButton.disabled = false;
            
            const fields = this.form.querySelectorAll('input, textarea');
            fields.forEach(field => {
                field.parentElement.classList.remove('focused');
            });
        }, 3000);
    }
}

// ============================================
// IMAGE LOADER
// ============================================

class ImageLoader {
    constructor() {
        this.init();
    }

    init() {
        const images = document.querySelectorAll('img[loading="lazy"]');
        
        images.forEach(img => {
            if (img.complete) {
                img.classList.add('loaded');
            } else {
                img.addEventListener('load', () => {
                    img.classList.add('loaded');
                });
                
                img.addEventListener('error', () => {
                    img.style.opacity = '1';
                    img.style.background = 'linear-gradient(135deg, #FF6B9D, #C44569)';
                });
            }
        });
    }
}

// ============================================
// PARALLAX EFFECTS
// ============================================

class ParallaxEffects {
    constructor() {
        this.init();
    }

    init() {
        // Hero gradient parallax (disabled on mobile for performance)
        const heroGradient = document.querySelector('.hero-gradient');
        if (heroGradient) {
            // Check if device is mobile
            const isMobile = window.innerWidth <= 768 || 
                           ('ontouchstart' in window) || 
                           (navigator.maxTouchPoints > 0);
            
            if (!isMobile) {
                const handleParallax = throttle(() => {
                    const scrolled = window.pageYOffset;
                    const speed = 0.3;
                    heroGradient.style.transform = `translateY(${scrolled * speed}px)`;
                }, 16); // ~60fps

                window.addEventListener('scroll', handleParallax, { passive: true });
            }
        }
    }
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    new Preloader();
    new Navigation();
    new ScrollAnimations();
    new Counters();
    new FormHandler();
    new ImageLoader();
    new ParallaxEffects();

    // Handle orientation change for better mobile experience
    let orientationTimeout;
    window.addEventListener('orientationchange', () => {
        clearTimeout(orientationTimeout);
        orientationTimeout = setTimeout(() => {
            // Close mobile menu on orientation change
            const menu = document.querySelector('.nav-menu');
            const toggle = document.getElementById('navToggle');
            if (menu && menu.classList.contains('active')) {
                menu.classList.remove('active');
                if (toggle) toggle.classList.remove('active');
                document.body.style.overflow = '';
                document.body.style.position = '';
                document.body.style.width = '';
            }
            // Force reflow to fix layout issues
            window.dispatchEvent(new Event('resize'));
        }, 100);
    });

    console.log('✨ VENUS — сайт ініціалізовано');
});

// ============================================
// PERFORMANCE OPTIMIZATIONS
// ============================================

// Throttle function
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Smooth scroll polyfill
if (!('scrollBehavior' in document.documentElement.style)) {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/gh/cferdinandi/smooth-scroll@15.0.0/dist/smooth-scroll.polyfills.min.js';
    document.head.appendChild(script);
}
