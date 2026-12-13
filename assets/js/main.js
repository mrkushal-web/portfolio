(function() {
  "use strict";

  /*--------- Header Toggle Start ---------*/
  const header = document.getElementById('header');
  const headerToggleBtn = document.querySelector('.header-toggle');
  const headerToggleIcon = headerToggleBtn ? headerToggleBtn.querySelector('i') : null;

  function headerToggle() {
    if (!header || !headerToggleBtn) return;
    const isOpen = header.classList.toggle('header-show');
    headerToggleBtn.setAttribute('aria-expanded', String(isOpen));
    headerToggleBtn.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    if (headerToggleIcon) {
      headerToggleIcon.classList.toggle('bi-list', !isOpen);
      headerToggleIcon.classList.toggle('bi-x', isOpen);
    }
  }

  if (headerToggleBtn) {
    headerToggleBtn.addEventListener('click', headerToggle);
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && header && header.classList.contains('header-show') && window.innerWidth < 1200) {
        headerToggle();
        headerToggleBtn.focus();
      }
    });
    const desktopMedia = window.matchMedia('(min-width: 1200px)');
    desktopMedia.addEventListener('change', function(e) {
      if (e.matches && header && header.classList.contains('header-show')) headerToggle();
    });
  }
  /*---------- Header Toggle End ----------*/

  /*--------- Smooth Scroll Start ---------*/
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const section = document.getElementById(href.substring(1));
      if (!section) return;
      e.preventDefault();
      if (header && header.classList.contains('header-show')) {
        headerToggle();
      }
      section.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start'
      });
      if (window.location.hash) {
        history.replaceState(history.state, '', window.location.pathname + window.location.search);
      }
    });
  });
  /*---------- Smooth Scroll End ----------*/

  
  /*--------- Scroll Top Button Start ---------*/
  const scrollTop = document.querySelector('.scroll-top');
  if (scrollTop) {
    scrollTop.addEventListener('click', function(e) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      });
    });
  }
  /*---------- Scroll Top Button End ----------*/

  /**
   * Animation on scroll function and init
   */
  function aosInit() {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });
  }
  aosInit();

  /**
   * Init typed.js
   */
  const selectTyped = document.querySelector('.typed');
  if (selectTyped) {
    let typed_strings = selectTyped.getAttribute('data-typed-items');
    typed_strings = typed_strings.split(',');
    new Typed('.typed', {
      strings: typed_strings,
      loop: true,
      typeSpeed: 100,
      backSpeed: 50,
      backDelay: 2000
    });
  }

  /**
   * Initiate Pure Counter
   */
  new PureCounter();

  /**
   * Initiate glightbox
   */
  GLightbox({
    selector: '.glightbox',
    preload: false
  });

  /*--------- Portfolio Filter & Load More Start ---------*/
  document.querySelectorAll('.isotope-layout').forEach(function(isotopeItem) {
    const container = isotopeItem.querySelector('.isotope-container');
    if (!container) return;
    const items = Array.from(container.querySelectorAll('.isotope-item'));
    const cards = Array.from(container.querySelectorAll('.portfolio-wrap'));
    const filters = Array.from(isotopeItem.querySelectorAll('.isotope-filters li')).map(element => ({
      element,
      button: element.querySelector('button')
    }));
    const loadMore = isotopeItem.querySelector('.load-more-btn');
    const projectCount = isotopeItem.querySelector('.portfolio-count');
    const batchSize = 6;
    let visibleCount = loadMore ? batchSize : items.length;
    let currentFilter = isotopeItem.getAttribute('data-default-filter') || '*';
    let layoutFrame = null;

    function getMatchingItems() {
      return items.filter(item => currentFilter === '*' || item.matches(currentFilter));
    }

    let matchingItems = getMatchingItems();

    const initIsotope = new Isotope(container, {
      itemSelector: '.isotope-item',
      layoutMode: isotopeItem.getAttribute('data-layout') || 'fitRows',
      sortBy: isotopeItem.getAttribute('data-sort') || 'original-order',
      initLayout: false,
      resize: false
    });

    function alignPortfolioCards() {
      if (!cards.length) return;
      cards.forEach(card => card.style.minHeight = '');
      const visibleCards = initIsotope.filteredItems.map(item => item.element.querySelector('.portfolio-wrap')).filter(Boolean);
      if (visibleCards.length && window.innerWidth >= 768) {
        const maxHeight = Math.max(...visibleCards.map(card => card.offsetHeight));
        visibleCards.forEach(card => card.style.minHeight = `${maxHeight}px`);
      }
      initIsotope.layout();
      if (typeof AOS !== 'undefined') AOS.refresh();
    }

    function schedulePortfolioLayout() {
      if (layoutFrame !== null) return;
      layoutFrame = requestAnimationFrame(function() {
        layoutFrame = null;
        alignPortfolioCards();
      });
    }

    function updatePortfolio() {
      const visibleItems = new Set(matchingItems.slice(0, visibleCount));
      initIsotope.arrange({
        filter: function(item) {
          return visibleItems.has(item);
        }
      });
      if (projectCount) {
        projectCount.textContent = `Showing ${visibleItems.size} of ${matchingItems.length} projects`;
      }
      if (loadMore) {
        loadMore.hidden = visibleItems.size >= matchingItems.length;
      }
    }

    filters.forEach(function(filter) {
      filter.element.addEventListener('click', function() {
        filters.forEach(function(item) {
          const active = item === filter;
          item.element.classList.toggle('filter-active', active);
          if (item.button) item.button.setAttribute('aria-pressed', String(active));
        });
        currentFilter = filter.element.getAttribute('data-filter') || '*';
        matchingItems = getMatchingItems();
        visibleCount = loadMore ? batchSize : items.length;
        updatePortfolio();
      });
    });

    if (loadMore) {
      loadMore.addEventListener('click', function() {
        visibleCount += batchSize;
        updatePortfolio();
      });
    }

    initIsotope.on('arrangeComplete', schedulePortfolioLayout);
    window.addEventListener('resize', schedulePortfolioLayout);
    if (document.fonts) document.fonts.ready.then(schedulePortfolioLayout);
    updatePortfolio();
  });
  /*---------- Portfolio Filter & Load More End ----------*/

  /*--------- Contact Form Start ---------*/
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
      e.preventDefault();

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const formStatus = contactForm.querySelector('.form-status');
      const buttonText = submitBtn.innerHTML;

      if (submitBtn.disabled) return;

      formStatus.hidden = false;
      formStatus.className = 'form-status loading';
      formStatus.textContent = 'Sending your message...';

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Sending...';

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: {
            'Accept': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Form submission failed');
        }

        formStatus.className = 'form-status success';
        formStatus.innerHTML = '<i class="bi bi-check-circle me-2"></i>Thank you! Your message has been sent successfully.';
        contactForm.reset();
      } catch (error) {
        formStatus.className = 'form-status error';
        formStatus.innerHTML = '<i class="bi bi-exclamation-circle me-2"></i>Unable to send your message. Please try again or contact me directly by email.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = buttonText;
      }
    });
  }
  /*---------- Contact Form End ----------*/

  /*--------- Copyright Year Start ---------*/
  const copyrightYear = document.getElementById('copyright-year');
  if (copyrightYear) {
    copyrightYear.textContent = new Date().getFullYear();
  }
  /*---------- Copyright Year End ----------*/

  /**
   * Correct scrolling position upon page load for URLs containing hash links.
   */
  window.addEventListener('load', function() {
    const section = document.getElementById(window.location.hash.slice(1));
    if (!section) return;
    setTimeout(() => {
      const scrollMarginTop = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      window.scrollTo({
        top: section.offsetTop - scrollMarginTop,
        behavior: 'smooth'
      });
    }, 100);
  });

  /*--------- Scrollspy & Scroll Top Start ---------*/
  const navItems = Array.from(document.querySelectorAll('.navmenu a')).map(link => ({
    link,
    section: document.getElementById(link.hash.slice(1))
  })).filter(item => item.section);
  let activeNav;
  let scrollFrame = null;

  function updateScrollState() {
    const scrollY = window.scrollY;
    const position = scrollY + 200;
    let currentNav = null;

    navItems.forEach(item => {
      const top = item.section.offsetTop;
      if (position >= top && position <= top + item.section.offsetHeight) {
        currentNav = item;
      }
    });

    if (scrollTop) {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollHeight > 0 ? Math.min(100, Math.max(0, (scrollY / scrollHeight) * 100)) : 0;
      scrollTop.classList.toggle('active', scrollY > 100);
      scrollTop.style.setProperty('--scroll-progress', progress);
    }

    if (activeNav !== currentNav) {
      navItems.forEach(item => item.link.classList.toggle('active', item === currentNav));
      activeNav = currentNav;
    }
  }

  function scheduleScrollUpdate() {
    if (scrollFrame !== null) return;
    scrollFrame = requestAnimationFrame(function() {
      scrollFrame = null;
      updateScrollState();
    });
  }

  window.addEventListener('load', scheduleScrollUpdate);
  window.addEventListener('resize', scheduleScrollUpdate);
  document.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
  scheduleScrollUpdate();

  if ('ResizeObserver' in window) {
    const scrollResizeObserver = new ResizeObserver(scheduleScrollUpdate);
    scrollResizeObserver.observe(document.body);
  }
  /*---------- Scrollspy & Scroll Top End ----------*/

})();
