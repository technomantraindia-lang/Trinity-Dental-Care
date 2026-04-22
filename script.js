document.addEventListener('DOMContentLoaded', () => {
    // Sticky Header
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Scroll Animation Intesection Observer
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(el => {
        observer.observe(el);
    });

    // CTA parallax background
    const ctaSection = document.querySelector('.cta');
    const ctaBg = document.querySelector('.cta .cta-bg');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileViewport = window.matchMedia('(max-width: 900px)');

    const updateCtaParallax = () => {
        if (!ctaSection || !ctaBg) return;

        if (reducedMotion.matches || mobileViewport.matches) {
            ctaBg.style.transform = 'translate3d(0, 0, 0) scale(1)';
            return;
        }

        const rect = ctaSection.getBoundingClientRect();
        const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

        if (rect.bottom < 0 || rect.top > viewportHeight) return;

        const progress = (rect.top + rect.height) / (viewportHeight + rect.height);
        const offset = (progress - 0.5) * 56;

        ctaBg.style.transform = `translate3d(0, ${offset}px, 0) scale(1.08)`;
    };

    let ctaTicking = false;
    const requestCtaParallax = () => {
        if (ctaTicking) return;
        ctaTicking = true;
        window.requestAnimationFrame(() => {
            updateCtaParallax();
            ctaTicking = false;
        });
    };

    window.addEventListener('scroll', requestCtaParallax, { passive: true });
    window.addEventListener('resize', requestCtaParallax);
    updateCtaParallax();

    // About visual subtle parallax
    const aboutShell = document.querySelector('#about .about-visual-shell');
    if (aboutShell && !reducedMotion.matches) {
        let aboutTicking = false;
        let targetX = 0;
        let targetY = 0;

        const applyAboutParallax = () => {
            aboutShell.style.transform = `perspective(900px) rotateX(${targetY * -0.18}deg) rotateY(${targetX * 0.18}deg)`;
            aboutTicking = false;
        };

        aboutShell.addEventListener('mousemove', (event) => {
            const rect = aboutShell.getBoundingClientRect();
            const px = (event.clientX - rect.left) / rect.width - 0.5;
            const py = (event.clientY - rect.top) / rect.height - 0.5;
            targetX = px * 14;
            targetY = py * 14;

            if (!aboutTicking) {
                aboutTicking = true;
                window.requestAnimationFrame(applyAboutParallax);
            }
        });

        aboutShell.addEventListener('mouseleave', () => {
            targetX = 0;
            targetY = 0;
            if (!aboutTicking) {
                aboutTicking = true;
                window.requestAnimationFrame(applyAboutParallax);
            }
        });
    }

    // Mobile Menu Toggle
    let mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (mobileBtn && navLinks) {
        // Replace node to clear any previously bound listeners (live-reload safe)
        const freshMobileBtn = mobileBtn.cloneNode(true);
        mobileBtn.parentNode.replaceChild(freshMobileBtn, mobileBtn);
        mobileBtn = freshMobileBtn;

        mobileBtn.dataset.menuBound = 'true';
        const isMobileView = () => window.matchMedia('(max-width: 768px)').matches;
        const navDropdowns = Array.from(navLinks.querySelectorAll('.nav-dropdown'));
        const closeMobileSubmenus = () => {
            navDropdowns.forEach((dropdown) => dropdown.classList.remove('open'));
        };
        let isMenuOpen = false;

        const setMenuOpen = (isOpen) => {
            const shouldOpen = Boolean(isOpen) && isMobileView();
            isMenuOpen = shouldOpen;
            navLinks.classList.toggle('open', shouldOpen);
            navLinks.hidden = isMobileView() ? !shouldOpen : false;
            mobileBtn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
            if (!shouldOpen) closeMobileSubmenus();
        };

        // initialize aria-expanded
        setMenuOpen(false);

        mobileBtn.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            const opened = !navLinks.classList.contains('open');
            setMenuOpen(opened);

            if (opened) {
                const firstLink = navLinks.querySelector('a');
                if (firstLink) firstLink.focus();
            } else {
                mobileBtn.focus();
            }
        });

        // Toggle services submenu on mobile
        navDropdowns.forEach((dropdown) => {
            const toggle = dropdown.querySelector('.nav-dropdown-toggle');
            if (!toggle) return;

            toggle.addEventListener('click', (event) => {
                if (!isMobileView()) return;
                event.preventDefault();
                event.stopPropagation();

                const willOpen = !dropdown.classList.contains('open');
                closeMobileSubmenus();
                if (willOpen) dropdown.classList.add('open');
            });
        });

        // close on nav link click (except mobile dropdown toggle)
        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                if (isMobileView() && link.classList.contains('nav-dropdown-toggle')) return;
                setMenuOpen(false);
            });
        });

        // close when clicking outside menu/button
        document.addEventListener('click', (event) => {
            const clickInsideMenu = navLinks.contains(event.target);
            const clickOnButton = mobileBtn.contains(event.target);
            if (!clickInsideMenu && !clickOnButton) {
                setMenuOpen(false);
            }
        });

        // close on Escape
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                setMenuOpen(false);
                mobileBtn.focus();
            }
        });

        // reset menu state if viewport returns to desktop
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) {
                setMenuOpen(false);
                navLinks.hidden = false;
                closeMobileSubmenus();
            } else if (!navLinks.classList.contains('open')) {
                navLinks.hidden = true;
                closeMobileSubmenus();
            }
        });
    }

    /* ── Slider initializer for any .services-slider instance ── */
    const sliders = Array.from(document.querySelectorAll('.services-slider'));
    sliders.forEach(slider => {
      const grid = slider.querySelector('.products-grid');
      if (!grid) return; // nothing to do

      const cards = Array.from(grid.querySelectorAll('.product-card'));
      if (!cards.length) return; // no cards

      // Ensure slider has a nav container and a dots wrapper
      let nav = slider.querySelector('.slider-nav');
      if (!nav) {
        nav = document.createElement('div');
        nav.className = 'slider-nav';
        slider.appendChild(nav);
      }

      let dotsWrap = nav.querySelector('.slider-dots');
      if (!dotsWrap) {
        dotsWrap = document.createElement('div');
        dotsWrap.className = 'slider-dots';
        nav.prepend(dotsWrap);
      }

      const prevBtn = nav.querySelector('.slider-btn.prev');
      const nextBtn = nav.querySelector('.slider-btn.next');

      // Build/refresh dot buttons
      let dots = [];
      dotsWrap.innerHTML = '';
      dotsWrap.style.display = 'flex';
      dotsWrap.style.justifyContent = 'center';
      dotsWrap.style.gap = '8px';
      cards.forEach((_, i) => {
        const btn = document.createElement('button');
        btn.setAttribute('aria-label', `Slide ${i + 1}`);
        btn.addEventListener('click', () => scrollToCard(i));
        dotsWrap.appendChild(btn);
        dots.push(btn);
      });

      function scrollToCard(index) {
        const card = cards[index];
        if (!card) return;
        // Prefer scrollIntoView for robust cross-layout centering
        try {
          card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } catch (err) {
          const left = card.offsetLeft - (grid.clientWidth - card.offsetWidth) / 2;
          if (grid.scrollTo) grid.scrollTo({ left, behavior: 'smooth' });
          else grid.scrollLeft = left;
        }
      }

      function getActiveIndex() {
        const gridRect = grid.getBoundingClientRect();
        const centerX = gridRect.left + gridRect.width / 2;
        let best = 0, minDist = Infinity;
        cards.forEach((c, i) => {
          const r = c.getBoundingClientRect();
          const cCenter = r.left + r.width / 2;
          const dist = Math.abs(cCenter - centerX);
          if (dist < minDist) { minDist = dist; best = i; }
        });
        return best;
      }

      function updateUI() {
        const idx = getActiveIndex();
        if (dots && dots.length) dots.forEach((d, i) => d.classList.toggle('active', i === idx));
      }

      if (prevBtn) prevBtn.addEventListener('click', () => {
        const idx = getActiveIndex();
        const nextIdx = (idx - 1 + cards.length) % cards.length;
        scrollToCard(nextIdx);
      });

      if (nextBtn) nextBtn.addEventListener('click', () => {
        const idx = getActiveIndex();
        const nextIdx = (idx + 1) % cards.length;
        scrollToCard(nextIdx);
      });

      grid.addEventListener('scroll', updateUI, { passive: true });
      window.addEventListener('resize', updateUI);

      // Keyboard
      slider.tabIndex = 0;
      slider.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft' && prevBtn)  prevBtn.click();
        if (e.key === 'ArrowRight' && nextBtn) nextBtn.click();
      });

      // Recalculate after images load to avoid mis-centering
      const imgs = slider.querySelectorAll('img');
      let loaded = 0;
      if (imgs.length === 0) setTimeout(updateUI, 80);
      imgs.forEach(img => {
        if (img.complete) {
          loaded++;
          if (loaded === imgs.length) setTimeout(updateUI, 60);
        } else {
          img.addEventListener('load', () => {
            loaded++;
            if (loaded === imgs.length) setTimeout(updateUI, 60);
          });
        }
      });

      // Init
      setTimeout(updateUI, 160);
    });

    // Services strip dots (mobile/tablet horizontal strip)
    const serviceStripGrid = document.querySelector('#services .service-strip-grid');
    if (serviceStripGrid) {
      const strips = Array.from(serviceStripGrid.querySelectorAll('.service-strip'));
      if (strips.length) {
        let dotsWrap = document.querySelector('#services .service-strip-dots');
        if (!dotsWrap) {
          dotsWrap = document.createElement('div');
          dotsWrap.className = 'slider-dots service-strip-dots';
          serviceStripGrid.insertAdjacentElement('afterend', dotsWrap);
        }

        const dots = [];
        dotsWrap.innerHTML = '';

        const scrollToStrip = (index) => {
          const strip = strips[index];
          if (!strip) return;
          try {
            strip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
          } catch (err) {
            const left = strip.offsetLeft - (serviceStripGrid.clientWidth - strip.offsetWidth) / 2;
            if (serviceStripGrid.scrollTo) serviceStripGrid.scrollTo({ left, behavior: 'smooth' });
            else serviceStripGrid.scrollLeft = left;
          }
        };

        const getActiveIndex = () => {
          const gridRect = serviceStripGrid.getBoundingClientRect();
          const centerX = gridRect.left + gridRect.width / 2;
          let best = 0;
          let minDist = Infinity;
          strips.forEach((strip, i) => {
            const rect = strip.getBoundingClientRect();
            const stripCenter = rect.left + rect.width / 2;
            const dist = Math.abs(stripCenter - centerX);
            if (dist < minDist) {
              minDist = dist;
              best = i;
            }
          });
          return best;
        };

        const updateDots = () => {
          const idx = getActiveIndex();
          dots.forEach((dot, i) => dot.classList.toggle('active', i === idx));
        };

        strips.forEach((_, i) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.setAttribute('aria-label', `Service ${i + 1}`);
          dot.addEventListener('click', () => scrollToStrip(i));
          dotsWrap.appendChild(dot);
          dots.push(dot);
        });

        serviceStripGrid.addEventListener('scroll', updateDots, { passive: true });
        window.addEventListener('resize', updateDots);
        setTimeout(updateDots, 120);
      }
    }

    // Contact form -> compose email to clinic inbox
    const contactForms = Array.from(document.querySelectorAll('.contact-form'));
    contactForms.forEach((form) => {
      form.addEventListener('submit', (event) => {
        event.preventDefault();

        const fullName = (form.querySelector('[name="name"]')?.value || '').trim();
        const email = (form.querySelector('[name="email"]')?.value || '').trim();
        const phone = (form.querySelector('[name="phone"]')?.value || '').trim();
        const service = (form.querySelector('[name="service"]')?.value || '').trim();
        const message = (form.querySelector('[name="message"]')?.value || '').trim();

        const subject = `Appointment Request - ${fullName || 'Website Visitor'}`;
        const bodyLines = [
          'New appointment request from website:',
          '',
          `Full Name: ${fullName || '-'}`,
          `Email Address: ${email || '-'}`,
          `Phone Number: ${phone || '-'}`,
          `Service Required: ${service || '-'}`,
          '',
          'Message/Concerns:',
          message || '-'
        ];
        const body = bodyLines.join('\n');

        const mailtoUrl =
          `mailto:care@trinitydental.co.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailtoUrl;
      });
    });
});
