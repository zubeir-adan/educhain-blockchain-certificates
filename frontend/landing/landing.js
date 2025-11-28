// Landing Page JavaScript - EduChain
// Handles carousel, login dropdown, and smooth interactions

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎨 EduChain Landing Page Loaded');
    
    // Initialize all components
    initLoginDropdown();
    initCarousel();
    initSmoothScroll();
    initScrollAnimations();
    initFAQ();
});

// ========================================
// LOGIN DROPDOWN
// ========================================

function initLoginDropdown() {
    const loginBtn = document.getElementById('loginBtn');
    const loginDropdown = document.getElementById('loginDropdown');
    const continueBtn = document.getElementById('continueLoginBtn');
    
    if (!loginBtn || !loginDropdown || !continueBtn) {
        console.warn('⚠️ Login dropdown elements not found');
        return;
    }
    
    // Toggle dropdown on button click
    loginBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        loginDropdown.classList.toggle('hidden');
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!loginDropdown.contains(e.target) && e.target !== loginBtn) {
            loginDropdown.classList.add('hidden');
        }
    });
    
    // Prevent dropdown close when clicking inside
    loginDropdown.addEventListener('click', (e) => {
        e.stopPropagation();
    });
    
    // Handle continue button
    continueBtn.addEventListener('click', handleLoginContinue);
    
    console.log('✅ Login dropdown initialized');
}

function handleLoginContinue() {
    const selectedRole = document.querySelector('input[name="loginType"]:checked').value;
    
    console.log('🔐 Login as:', selectedRole);
    
    if (selectedRole === 'admin') {
        // Redirect to admin portal
        window.location.href = '../admin-portal/index.html';
    } else if (selectedRole === 'institution') {
        // Redirect to institution portal
        window.location.href = '../institution-portal/index.html';
    }
}

// ========================================
// CAROUSEL
// ========================================

let currentSlide = 0;
let carouselInterval = null;

function initCarousel() {
    const track = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const dots = document.querySelectorAll('.dot');
    
    if (!track || !prevBtn || !nextBtn) {
        console.warn('⚠️ Carousel elements not found');
        return;
    }
    
    const cards = track.querySelectorAll('.advantage-card');
    const totalSlides = cards.length;
    
    // Previous button
    prevBtn.addEventListener('click', () => {
        stopAutoPlay();
        previousSlide();
        startAutoPlay();
    });
    
    // Next button
    nextBtn.addEventListener('click', () => {
        stopAutoPlay();
        nextSlide();
        startAutoPlay();
    });
    
    // Dot navigation
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            stopAutoPlay();
            goToSlide(index);
            startAutoPlay();
        });
    });
    
    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    
    track.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });
    
    track.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });
    
    function handleSwipe() {
        if (touchEndX < touchStartX - 50) {
            // Swipe left - next slide
            stopAutoPlay();
            nextSlide();
            startAutoPlay();
        }
        if (touchEndX > touchStartX + 50) {
            // Swipe right - previous slide
            stopAutoPlay();
            previousSlide();
            startAutoPlay();
        }
    }
    
    // Auto-play
    function startAutoPlay() {
        carouselInterval = setInterval(() => {
            nextSlide();
        }, 5000); // Change slide every 5 seconds
    }
    
    function stopAutoPlay() {
        if (carouselInterval) {
            clearInterval(carouselInterval);
            carouselInterval = null;
        }
    }
    
    function nextSlide() {
        currentSlide = (currentSlide + 1) % totalSlides;
        updateCarousel();
    }
    
    function previousSlide() {
        currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
        updateCarousel();
    }
    
    function goToSlide(index) {
        currentSlide = index;
        updateCarousel();
    }
    
    function updateCarousel() {
        // Calculate offset
        const cardWidth = 320; // Fixed width from CSS
        const gap = 24; // 1.5rem gap
        const offset = -(currentSlide * (cardWidth + gap));
        
        // Move track
        track.style.transform = `translateX(${offset}px)`;
        
        // Update dots
        document.querySelectorAll('.dot').forEach((dot, index) => {
            if (index === currentSlide) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }
    
    // Pause auto-play on hover
    track.addEventListener('mouseenter', stopAutoPlay);
    track.addEventListener('mouseleave', startAutoPlay);
    
    // Start auto-play
    startAutoPlay();
    
    // Initial position
    updateCarousel();
    
    console.log('✅ Carousel initialized with', totalSlides, 'slides');
}

// ========================================
// SMOOTH SCROLL
// ========================================

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            
            // Only handle internal anchors
            if (href === '#' || href.length <= 1) return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    console.log('✅ Smooth scroll initialized');
}

// ========================================
// SCROLL ANIMATIONS
// ========================================

function initScrollAnimations() {
    // Observe elements for fade-in on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Elements to animate on scroll
    const animatedElements = document.querySelectorAll(
        '.about-paragraph, .impact-item, .advantage-card, .footer-column'
    );
    
    animatedElements.forEach(el => {
        // Set initial state
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        
        // Observe
        observer.observe(el);
    });
    
    console.log('✅ Scroll animations initialized');
}

// ========================================
// NAVBAR SCROLL EFFECT
// ========================================

let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.style.background = 'rgba(15, 23, 42, 0.95)';
        navbar.style.backdropFilter = 'blur(20px)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.05)';
    }
    
    lastScroll = currentScroll;
});

// ========================================
// STATS COUNTER ANIMATION
// ========================================

function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start);
        }
    }, 16);
}

// Animate stats when they come into view
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statValue = entry.target.querySelector('.stat-value');
            if (statValue && !statValue.dataset.animated) {
                statValue.dataset.animated = 'true';
                
                // Check if it's a number
                const value = statValue.textContent.trim();
                if (!isNaN(value)) {
                    animateCounter(statValue, parseInt(value));
                }
            }
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-item').forEach(stat => {
    statsObserver.observe(stat);
});

// ========================================
// FLOATING CARDS ANIMATION
// ========================================

function initFloatingCards() {
    const cards = document.querySelectorAll('.floating-card');
    
    cards.forEach((card, index) => {
        // Add slight parallax effect on mouse move
        document.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            const { innerWidth, innerHeight } = window;
            
            const xOffset = (clientX - innerWidth / 2) / 50;
            const yOffset = (clientY - innerHeight / 2) / 50;
            
            card.style.transform = `translate(${xOffset * (index + 1)}px, ${yOffset * (index + 1)}px)`;
        });
    });
}

// Initialize floating cards if they exist
if (document.querySelector('.floating-card')) {
    initFloatingCards();
    console.log('✅ Floating cards initialized');
}

// ========================================
// FORM VALIDATION HELPERS (For future forms)
// ========================================

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validateEthereumAddress(address) {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
}

// Export for use in other files
window.EduChainUtils = {
    validateEmail,
    validateEthereumAddress
};

// ========================================
// INTERSECTION OBSERVER FOR PERFORMANCE
// ========================================

// Lazy load images if any
const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        }
    });
});

document.querySelectorAll('img[data-src]').forEach(img => {
    imageObserver.observe(img);
});

// ========================================
// ACCESSIBILITY IMPROVEMENTS
// ========================================

// Add keyboard navigation to carousel
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
        document.getElementById('prevBtn')?.click();
    } else if (e.key === 'ArrowRight') {
        document.getElementById('nextBtn')?.click();
    }
});

// Focus trap for dropdown
const loginDropdown = document.getElementById('loginDropdown');
if (loginDropdown) {
    loginDropdown.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            loginDropdown.classList.add('hidden');
            document.getElementById('loginBtn')?.focus();
        }
    });
}

// ========================================
// PERFORMANCE MONITORING
// ========================================

// Log page load performance
window.addEventListener('load', () => {
    const perfData = performance.timing;
    const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
    console.log(`📊 Page loaded in ${pageLoadTime}ms`);
});

// ========================================
// ERROR HANDLING
// ========================================

window.addEventListener('error', (e) => {
    console.error('❌ JavaScript Error:', e.message);
});

// ========================================
// FAQ ACCORDION
// ========================================

function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', () => {
            // Close all other items
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Toggle current item
            item.classList.toggle('active');
        });
    });
    
    console.log('✅ FAQ accordion initialized');
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

// Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function for scroll events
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

// Add debounced resize handler
window.addEventListener('resize', debounce(() => {
    console.log('📐 Window resized');
    // Re-calculate carousel positions if needed
    const track = document.getElementById('carouselTrack');
    if (track) {
        const cardWidth = 320; // Fixed width
        const gap = 24; // 1.5rem gap
        const offset = -(currentSlide * (cardWidth + gap));
        track.style.transform = `translateX(${offset}px)`;
    }
}, 250));

// ========================================
// PRELOADER (Optional - if needed)
// ========================================

function hidePreloader() {
    const preloader = document.getElementById('preloader');
    if (preloader) {
        preloader.style.opacity = '0';
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 300);
    }
}

// Hide preloader when everything is loaded
window.addEventListener('load', () => {
    hidePreloader();
});

// ========================================
// EASTER EGG (Optional fun feature)
// ========================================

let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.key);
    konamiCode = konamiCode.slice(-10);
    
    if (konamiCode.join(',') === konamiSequence.join(',')) {
        console.log('🎉 Konami Code Activated! Welcome, blockchain master!');
        document.body.style.animation = 'rainbow 2s infinite';
    }
});

// ========================================
// CONSOLE WELCOME MESSAGE
// ========================================

console.log('%c🎓 Welcome to EduChain! ', 'background: linear-gradient(135deg, #6366f1 0%, #10b981 100%); color: white; font-size: 20px; padding: 10px; border-radius: 8px;');
console.log('%cTrust. Verify. Empower.', 'color: #6366f1; font-size: 16px; font-weight: bold;');
console.log('%cBuilt with ❤️ for Africa', 'color: #10b981; font-size: 14px;');
console.log('%c\nInterested in the code? Check out our GitHub!', 'color: #94a3b8; font-size: 12px;');

// ========================================
// EXPORT FOR GLOBAL USE
// ========================================

window.EduChain = {
    validateEmail,
    validateEthereumAddress,
    debounce,
    throttle,
    version: '1.0.0'
};

console.log('✅ EduChain Landing Page Fully Initialized');