// script.js - Professional JavaScript for the enhanced website
// Features: Modular functions, accessibility, performance optimizations, and dynamic components

/* ========== Configuration & State ========== */
const galleryImages = [
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400'
];

let currentGalleryIndex = 0;
let currentTestimonialIndex = 0;

/* ========== Utilities ========== */
function debounce(func, wait = 150) {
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

/* ========== Safe DOM get helpers ========== */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/* ========== DOM Elements (may be null if not present on page) ========== */
const galleryGrid = $('#gallery-grid');
const lightbox = $('#lightbox');
const lightboxImg = $('#lightbox-img');
const lightboxCaption = $('#lightbox-caption');
const closeLightboxBtn = $('#close-lightbox');
const prevBtn = $('#prev');
const nextBtn = $('#next');

const testimonialSlider = $('#testimonial-slider'); // container
const testimonials = $$('.testimonial'); // NodeList -> array

const prevTestimonialBtn = $('#prev-testimonial');
const nextTestimonialBtn = $('#next-testimonial');

const contactForm = $('#contact-form');
const submitBtn = $('#submit-btn');

const hamburger = $('#hamburger');
const navList = $('#nav-list');

/* ========== Initialization ========== */
document.addEventListener('DOMContentLoaded', () => {
  if (galleryGrid) initGallery();
  if (testimonials.length) initTestimonials();
  if (contactForm) initFormValidation();
  initScrollAnimations();
  if (hamburger && navList) initMobileMenu();
  initKeyboardNavigation();
});

/* ===================== GALLERY & LIGHTBOX ===================== */
function initGallery() {
  // create gallery items
  galleryImages.forEach((src, index) => {
    const item = document.createElement('div');
    item.className = 'gallery-item';
    item.setAttribute('role', 'listitem');

    const img = document.createElement('img');
    img.dataset.src = src;
    img.alt = `Portfolio Image ${index + 1}`;
    img.loading = 'lazy';
    // Make the image focusable for keyboard interaction
    img.tabIndex = 0;

    item.appendChild(img);

    // click / keyboard interaction
    item.addEventListener('click', () => openLightbox(index));
    img.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });

    galleryGrid.appendChild(item);
  });

  // Lazy load images using IntersectionObserver
  const lazyImages = $$('img[data-src]', galleryGrid);
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          observer.unobserve(img);
        }
      });
    }, { rootMargin: '100px 0px' });

    lazyImages.forEach(img => imageObserver.observe(img));
  } else {
    // Fallback: load all images
    lazyImages.forEach(img => (img.src = img.dataset.src));
  }
}

/* ===== Lightbox functions (guarded) ===== */
function openLightbox(index = 0) {
  if (!lightbox || !lightboxImg) return;
  currentGalleryIndex = index;
  updateLightbox();
  lightbox.style.display = 'flex';
  lightbox.setAttribute('aria-hidden', 'false');

  // ensure focusable and move focus to close button or image
  if (closeLightboxBtn) closeLightboxBtn.focus();
}

function updateLightbox() {
  if (!lightboxImg || !lightboxCaption) return;
  lightboxImg.src = galleryImages[currentGalleryIndex];
  lightboxCaption.textContent = `Portfolio Image ${currentGalleryIndex + 1}`;
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.style.display = 'none';
  lightbox.setAttribute('aria-hidden', 'true');
  // return focus to the corresponding gallery item if possible
  const item = galleryGrid && galleryGrid.children[currentGalleryIndex];
  if (item) {
    const focusable = $('img', item) || item;
    if (focusable) focusable.focus();
  }
}

if (closeLightboxBtn) closeLightboxBtn.addEventListener('click', closeLightbox);
if (prevBtn) prevBtn.addEventListener('click', () => navigateGallery(-1));
if (nextBtn) nextBtn.addEventListener('click', () => navigateGallery(1));

function navigateGallery(direction) {
  currentGalleryIndex = (currentGalleryIndex + direction + galleryImages.length) % galleryImages.length;
  updateLightbox();
}

/* close on outside click */
if (lightbox) {
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}

/* keyboard controls for lightbox */
document.addEventListener('keydown', (e) => {
  if (!lightbox || lightbox.style.display !== 'flex') return;
  if (e.key === 'Escape') closeLightbox();
  else if (e.key === 'ArrowLeft') navigateGallery(-1);
  else if (e.key === 'ArrowRight') navigateGallery(1);
});

/* ===================== TESTIMONIALS ===================== */
function initTestimonials() {
  showTestimonial(currentTestimonialIndex);
  if (prevTestimonialBtn) prevTestimonialBtn.addEventListener('click', () => navigateTestimonials(-1));
  if (nextTestimonialBtn) nextTestimonialBtn.addEventListener('click', () => navigateTestimonials(1));

  // Optional: auto-rotate every 6s
  setInterval(() => navigateTestimonials(1), 6000);
}

function showTestimonial(index) {
  testimonials.forEach((testimonial, i) => {
    testimonial.classList.toggle('active', i === index);
    testimonial.setAttribute('aria-hidden', i === index ? 'false' : 'true');
  });
}

function navigateTestimonials(direction) {
  currentTestimonialIndex = (currentTestimonialIndex + direction + testimonials.length) % testimonials.length;
  showTestimonial(currentTestimonialIndex);
}

/* ===================== FORM VALIDATION ===================== */
function initFormValidation() {
  const fields = ['name', 'email', 'message'];
  fields.forEach(field => {
    const input = $(`#${field}`);
    const error = $(`#${field}-error`);
    if (!input || !error) return;
    // debounce validate on input for performance
    const debounced = debounce(() => validateField(input, error), 250);
    input.addEventListener('input', debounced);
    input.addEventListener('blur', () => validateField(input, error));
  });

  contactForm.addEventListener('submit', handleFormSubmit);
}

function validateField(input, errorElement) {
  if (!input || !errorElement) return true;
  const value = input.value.trim();
  let message = '';

  if (!value) {
    message = `${capitalize(input.name || input.id)} is required.`;
  } else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    message = 'Please enter a valid email address.';
  }

  errorElement.textContent = message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  return !message;
}

function capitalize(str = '') {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

async function handleFormSubmit(e) {
  e.preventDefault();
  if (!contactForm || !submitBtn) return;

  // validate all
  const isValid = ['name', 'email', 'message'].every(field => {
    const input = $(`#${field}`);
    const error = $(`#${field}-error`);
    return validateField(input, error);
  });

  if (!isValid) {
    // focus first invalid field
    const firstInvalid = contactForm.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  submitBtn.textContent = 'Sending...';
  submitBtn.disabled = true;

  try {
    // TODO: replace with actual API call / fetch
    await new Promise(resolve => setTimeout(resolve, 1200));
    alert('Message sent successfully!');
    contactForm.reset();
  } catch (err) {
    console.error('Form submission error:', err);
    alert('Error sending message. Please try again later.');
  } finally {
    submitBtn.textContent = 'Send Message';
    submitBtn.disabled = false;
  }
}

/* ===================== SCROLL ANIMATIONS ===================== */
function initScrollAnimations() {
  const sections = $$('section'); // using <section> elements
  if (!('IntersectionObserver' in window) || !sections.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  sections.forEach(section => observer.observe(section));
}

/* ===================== MOBILE MENU ===================== */
function initMobileMenu() {
  if (!hamburger || !navList) return;
  hamburger.addEventListener('click', () => {
    const active = navList.classList.toggle('active');
    hamburger.classList.toggle('active');
    hamburger.setAttribute('aria-expanded', active ? 'true' : 'false');
  });
}

/* ===================== KEYBOARD NAVIGATION ===================== */
function initKeyboardNavigation() {
  // smooth scroll for links inside #nav-list (guarded)
  if (!navList) return;
  navList.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
      // close mobile nav if open
      if (window.innerWidth <= 768 && navList.classList.contains('active')) {
        navList.classList.remove('active');
        if (hamburger) {
          hamburger.classList.remove('active');
          hamburger.setAttribute('aria-expanded', 'false');
        }
      }
    });
  });
}

/* ===================== Performance: placeholder ===================== */
// If you later use expensive scroll handlers, wrap them with debounce.
// Example: window.addEventListener('scroll', debounce(() => { /* ... */ }, 100));
