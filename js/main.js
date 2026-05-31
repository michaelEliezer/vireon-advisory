/**
 * VIREON ADVISORY — Main Scripts
 * Intro, scroll reveal, mobile menu, quiz, FAQ, form, toast
 */
(function () {
  'use strict';

  /* ---------------------------------------- */
  /* INTRO                                     */
  /* ---------------------------------------- */
  var introOverlay = document.getElementById('introOverlay');
  var introSkip = document.getElementById('introSkip');
  var mainSite = document.getElementById('mainSite');
  var introTimer = null;
  var finished = false;
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function exitIntro() {
    if (finished) return;
    finished = true;
    if (introTimer) clearTimeout(introTimer);
    introOverlay.classList.add('fade-out');
    if (mainSite) {
      mainSite.classList.add('visible');
    }
    setTimeout(function () {
      introOverlay.style.display = 'none';
    }, 900);
  }

  if (introSkip) introSkip.addEventListener('click', exitIntro);

  // Auto-exit after 2.8s (or immediately if reduced motion)
  if (prefersReduced) {
    // Disable smooth scroll for reduced motion
    document.documentElement.style.scrollBehavior = 'auto';
    exitIntro();
  } else {
    introTimer = setTimeout(exitIntro, 2800);
  }

  /* ---------------------------------------- */
  /* SCROLL REVEAL (IntersectionObserver)     */
  /* ---------------------------------------- */
  function initScrollReveal() {
    var reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

      reveals.forEach(function (el) { observer.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('visible'); });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollReveal);
  } else {
    // Delay slightly so intro can finish first
    setTimeout(initScrollReveal, prefersReduced ? 100 : 3200);
  }

  /* ---------------------------------------- */
  /* NAVBAR SCROLL STATE                      */
  /* ---------------------------------------- */
  var navbar = document.getElementById('navbar');
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(function () {
        if (navbar) {
          if (window.scrollY > 80) navbar.classList.add('scrolled');
          else navbar.classList.remove('scrolled');
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  /* ---------------------------------------- */
  /* MOBILE MENU                              */
  /* ---------------------------------------- */
  var hamburger = document.getElementById('hamburger');
  var mobileMenu = document.getElementById('mobileMenu');

  function openMobileMenu() {
    mobileMenu.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.classList.add('menu-open');
  }

  function closeMobileMenu() {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open');
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', function () {
      if (mobileMenu.classList.contains('open')) closeMobileMenu(); else openMobileMenu();
    });

    mobileMenu.querySelectorAll('.mobile-link, .mobile-cta').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        closeMobileMenu();
        hamburger.focus();
      }
    });
  }

  /* ---------------------------------------- */
  /* SMOOTH SCROLL                            */
  /* ---------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') { e.preventDefault(); return; }
      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
        closeMobileMenu();
      }
    });
  });

  /* ---------------------------------------- */
  /* ACTIVE NAV TRACKING                      */
  /* ---------------------------------------- */
  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.nav-links a, .mobile-link');

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.getAttribute('id');
          navLinks.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-35% 0px -35% 0px', threshold: 0 });

    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------------------------------------- */
  /* TOAST SYSTEM                             */
  /* ---------------------------------------- */
  var activeToast = null;

  function showToast(message) {
    if (activeToast) activeToast.remove();
    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.textContent = message;
    document.body.appendChild(toast);
    activeToast = toast;
    // Force reflow
    void toast.offsetWidth;
    setTimeout(function () {
      toast.style.opacity = '0';
      if (activeToast === toast) activeToast = null;
      setTimeout(function () { if (toast.parentNode) toast.remove(); }, 400);
    }, 2500);
  }

  document.querySelectorAll('.footer-link-soon, .footer-col--social a[href="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      showToast(this.textContent.trim() + ' — coming soon');
    });
  });

  /* ---------------------------------------- */
  /* QUIZ                                      */
  /* ---------------------------------------- */
  var quizContainer = document.getElementById('quizContainer');
  var quizQuestions = document.querySelectorAll('.quiz-question');
  var quizResult = document.getElementById('quizResult');
  var resultTitle = document.getElementById('resultTitle');
  var resultDesc = document.getElementById('resultDesc');
  var progressFill = document.getElementById('progressFill');
  var progressText = document.getElementById('progressText');
  var quizReset = document.getElementById('quizReset');
  var quizAnswers = {};
  var currentQuestion = 0;
  var totalQuestions = quizQuestions.length;

  function goToQuestion(index) {
    quizQuestions.forEach(function (q, i) {
      q.classList.toggle('active', i === index);
    });
    currentQuestion = index;
    updateProgress();
  }

  function updateProgress() {
    if (progressFill) {
      var pct = ((currentQuestion + 1) / totalQuestions) * 100;
      progressFill.style.width = pct + '%';
    }
    if (progressText) {
      progressText.textContent = 'Question ' + (currentQuestion + 1) + ' of ' + totalQuestions;
    }
  }

  function showResult() {
    var a = quizAnswers;
    var recommendation = '';
    var description = '';

    // Logic: cashflow or under $50k → Clarity Audit
    if (a.challenge === 'cashflow' || a.revenue === 'under10' || a.revenue === '10to50') {
      recommendation = 'Financial Clarity Audit';
      description = 'Based on your answers, starting with a focused financial review would give you the clearest picture of where your money is going and what to fix first.';
    }
    // Operations/reporting and $150k+ → Advisory Partner
    else if ((a.challenge === 'operations' || a.challenge === 'reporting') && a.revenue === 'over150') {
      recommendation = 'Advisory Partner';
      description = 'With your revenue level and operational focus, ongoing advisory support would help you build the systems and decision rhythms you need.';
    }
    // Growth direction or $50k+ → Growth Roadmap
    else if (a.challenge === 'growth' || a.revenue === '50to150' || a.revenue === 'over150') {
      recommendation = 'Growth Strategy Roadmap';
      description = 'You are at the stage where a focused 30-day plan would help you prioritize, align your team, and move forward with clarity.';
    }
    // Default
    else {
      recommendation = 'Financial Clarity Audit';
      description = 'A clarity audit is a good starting point to understand your current numbers and identify the highest-impact next steps.';
    }

    if (resultTitle) resultTitle.textContent = recommendation;
    if (resultDesc) resultDesc.textContent = description;
    quizResult.classList.add('visible');
    quizQuestions.forEach(function (q) { q.classList.remove('active'); });
    if (progressText) progressText.textContent = 'Quiz complete';
    if (progressFill) progressFill.style.width = '100%';
  }

  if (quizContainer) {
    quizQuestions.forEach(function (question) {
      question.querySelectorAll('.quiz-option').forEach(function (btn) {
        btn.addEventListener('click', function () {
          // Deselect siblings
          question.querySelectorAll('.quiz-option').forEach(function (b) {
            b.classList.remove('selected');
            b.setAttribute('aria-pressed', 'false');
          });
          this.classList.add('selected');
          this.setAttribute('aria-pressed', 'true');

          var qIndex = parseInt(question.getAttribute('data-question'));
          var val = this.getAttribute('data-value');

          // Map question index to answer key
          var keys = ['business', 'challenge', 'revenue', 'timeline'];
          quizAnswers[keys[qIndex]] = val;

          // Advance after short delay
          setTimeout(function () {
            if (qIndex < totalQuestions - 1) {
              goToQuestion(qIndex + 1);
            } else {
              showResult();
            }
          }, 350);
        });
      });
    });

    if (quizReset) {
      quizReset.addEventListener('click', function () {
        quizAnswers = {};
        currentQuestion = 0;
        quizResult.classList.remove('visible');
        document.querySelectorAll('.quiz-option.selected').forEach(function (b) {
          b.classList.remove('selected');
          b.setAttribute('aria-pressed', 'false');
        });
        goToQuestion(0);
      });
    }

    updateProgress();
  }

  /* ---------------------------------------- */
  /* FAQ ACCORDION                             */
  /* ---------------------------------------- */
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = this.getAttribute('aria-expanded') === 'true';
      var answer = document.getElementById(this.getAttribute('aria-controls'));

      // Close all others
      document.querySelectorAll('.faq-question').forEach(function (other) {
        if (other !== this) {
          other.setAttribute('aria-expanded', 'false');
          var otherAnswer = document.getElementById(other.getAttribute('aria-controls'));
          if (otherAnswer) otherAnswer.style.maxHeight = '0';
        }
      }.bind(this));

      // Toggle current
      this.setAttribute('aria-expanded', !expanded);
      if (answer) {
        answer.style.maxHeight = !expanded ? answer.scrollHeight + 'px' : '0';
      }
    });
  });

  /* ---------------------------------------- */
  /* CONTACT FORM                              */
  /* ---------------------------------------- */
  var contactForm = document.getElementById('contactForm');
  var formFeedback = document.getElementById('formFeedback');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      // Validate
      var isValid = true;
      this.querySelectorAll('[required]').forEach(function (field) {
        if (!field.value.trim()) {
          isValid = false;
          field.style.borderColor = '#ff5f57';
          setTimeout(function () { field.style.borderColor = ''; }, 3000);
        }
      });

      if (!isValid) {
        formFeedback.className = 'form-feedback visible error';
        formFeedback.textContent = 'Please fill in all required fields.';
        return;
      }

      // Email validation
      var emailField = this.querySelector('#contactEmail');
      if (emailField && emailField.value.trim()) {
        var emailInput = document.createElement('input');
        emailInput.type = 'email';
        emailInput.value = emailField.value.trim();
        if (!emailInput.checkValidity()) {
          formFeedback.className = 'form-feedback visible error';
          formFeedback.textContent = 'Please enter a valid email address.';
          emailField.style.borderColor = '#ff5f57';
          setTimeout(function () { emailField.style.borderColor = ''; }, 3000);
          return;
        }
      }

      // Sending state
      var btn = this.querySelector('button[type="submit"]');
      var originalText = btn.textContent;
      btn.textContent = 'Sending...';
      btn.disabled = true;
      formFeedback.className = 'form-feedback';

      // Simulate submission
      setTimeout(function () {
        formFeedback.className = 'form-feedback visible success';
        formFeedback.innerHTML = 'Thank you for your submission. For direct contact, email <a href="mailto:hello@vireonadvisory.com">hello@vireonadvisory.com</a>. We\'ll reply within 1 business day.';
        btn.textContent = originalText;
        btn.disabled = false;

        setTimeout(function () {
          formFeedback.className = 'form-feedback';
          formFeedback.innerHTML = '';
          contactForm.reset();
        }, 8000);
      }, 1200);
    });
  }

})();
