// ===================================
// Gallery Functionality for Café La Tienda
// ===================================

document.addEventListener('DOMContentLoaded', function() {
    initGallery();
});

function initGallery() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    const modal = document.getElementById('galleryModal');
    const modalImage = document.getElementById('modalImage');
    const modalClose = document.getElementById('modalClose');
    const modalPrev = document.getElementById('modalPrev');
    const modalNext = document.getElementById('modalNext');
    const modalCounter = document.getElementById('modalCounter');

    let currentImageIndex = 0;
    const images = [];

    // Collect all gallery images
    galleryItems.forEach((item, index) => {
        const img = item.querySelector('img');
        if (img) {
            images.push({
                src: img.src,
                alt: img.alt
            });

            // Click handler for gallery items
            item.addEventListener('click', function() {
                openModal(index);
            });

            // Keyboard accessibility
            item.setAttribute('tabindex', '0');
            item.setAttribute('role', 'button');
            item.setAttribute('aria-label', `View image ${index + 1}: ${img.alt}`);

            item.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openModal(index);
                }
            });
        }
    });

    // Open modal
    function openModal(index) {
        currentImageIndex = index;
        updateModalImage();
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling

        // Focus on close button for accessibility
        setTimeout(() => modalClose.focus(), 100);
    }

    // Close modal
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
    }

    // Update modal image
    function updateModalImage() {
        if (images.length === 0) return;

        const image = images[currentImageIndex];
        modalImage.src = image.src;
        modalImage.alt = image.alt;
        modalCounter.textContent = `${currentImageIndex + 1} / ${images.length}`;

        // Preload adjacent images for smooth navigation
        preloadAdjacentImages();
    }

    // Preload adjacent images
    function preloadAdjacentImages() {
        const prevIndex = (currentImageIndex - 1 + images.length) % images.length;
        const nextIndex = (currentImageIndex + 1) % images.length;

        [prevIndex, nextIndex].forEach(index => {
            const img = new Image();
            img.src = images[index].src;
        });
    }

    // Navigate to previous image
    function showPreviousImage() {
        currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
        updateModalImage();
        animateImageTransition('prev');
    }

    // Navigate to next image
    function showNextImage() {
        currentImageIndex = (currentImageIndex + 1) % images.length;
        updateModalImage();
        animateImageTransition('next');
    }

    // Animate image transition
    function animateImageTransition(direction) {
        modalImage.style.opacity = '0';
        modalImage.style.transform = direction === 'next' ? 'translateX(50px)' : 'translateX(-50px)';

        setTimeout(() => {
            modalImage.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            modalImage.style.opacity = '1';
            modalImage.style.transform = 'translateX(0)';
        }, 50);
    }

    // Event Listeners
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    if (modalPrev) {
        modalPrev.addEventListener('click', function(e) {
            e.stopPropagation();
            showPreviousImage();
        });
    }

    if (modalNext) {
        modalNext.addEventListener('click', function(e) {
            e.stopPropagation();
            showNextImage();
        });
    }

    // Close modal when clicking on background
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (!modal.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                closeModal();
                break;
            case 'ArrowLeft':
                showPreviousImage();
                break;
            case 'ArrowRight':
                showNextImage();
                break;
        }
    });

    // Touch swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    modal.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    modal.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swiped left - show next image
                showNextImage();
            } else {
                // Swiped right - show previous image
                showPreviousImage();
            }
        }
    }

    // Mouse wheel navigation
    modal.addEventListener('wheel', function(e) {
        if (!modal.classList.contains('active')) return;

        e.preventDefault();

        if (e.deltaY > 0) {
            showNextImage();
        } else {
            showPreviousImage();
        }
    }, { passive: false });

    // Lazy loading for gallery images
    if ('IntersectionObserver' in window) {
        const lazyImages = document.querySelectorAll('.gallery-item img[loading="lazy"]');

        const imageObserver = new IntersectionObserver(function(entries, observer) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.src; // Trigger loading
                    img.classList.add('loaded');
                    observer.unobserve(img);
                }
            });
        });

        lazyImages.forEach(img => imageObserver.observe(img));
    }

    // Add hover effect enhancement
    galleryItems.forEach(item => {
        const img = item.querySelector('img');
        if (!img) return;

        item.addEventListener('mouseenter', function() {
            img.style.transform = 'scale(1.15)';
        });

        item.addEventListener('mouseleave', function() {
            img.style.transform = 'scale(1)';
        });
    });

    // Fullscreen API support (optional enhancement)
    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            modal.requestFullscreen?.() ||
            modal.webkitRequestFullscreen?.() ||
            modal.msRequestFullscreen?.();
        } else {
            document.exitFullscreen?.() ||
            document.webkitExitFullscreen?.() ||
            document.msExitFullscreen?.();
        }
    }

    // Double-click to toggle fullscreen
    modalImage.addEventListener('dblclick', toggleFullscreen);

    // Zoom functionality (pinch-to-zoom simulation)
    let scale = 1;
    const maxScale = 3;
    const minScale = 1;

    modalImage.addEventListener('click', function(e) {
        if (scale === 1) {
            scale = 2;
            this.style.cursor = 'zoom-out';
        } else {
            scale = 1;
            this.style.cursor = 'zoom-in';
        }
        this.style.transform = `scale(${scale})`;
        e.stopPropagation();
    });

    // Reset zoom when changing images
    function resetZoom() {
        scale = 1;
        modalImage.style.transform = 'scale(1)';
        modalImage.style.cursor = 'zoom-in';
    }

    // Add reset zoom to navigation functions
    const originalShowNext = showNextImage;
    const originalShowPrev = showPreviousImage;

    showNextImage = function() {
        resetZoom();
        originalShowNext();
    };

    showPreviousImage = function() {
        resetZoom();
        originalShowPrev();
    };
}

// ===================================
// Gallery Grid Animation on Load
// ===================================
window.addEventListener('load', function() {
    const galleryItems = document.querySelectorAll('.gallery-item');

    galleryItems.forEach((item, index) => {
        setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
        }, index * 50);
    });
});

// ===================================
// Gallery Performance Optimization
// ===================================

// Debounce resize events
let resizeTimer;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
        // Recalculate gallery layout if needed
        const galleryGrid = document.querySelector('.gallery-grid');
        if (galleryGrid) {
            galleryGrid.style.transition = 'none';
            setTimeout(() => {
                galleryGrid.style.transition = '';
            }, 10);
        }
    }, 250);
});
