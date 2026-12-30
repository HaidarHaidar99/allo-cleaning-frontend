import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, MessageCircle, ChevronLeft, ChevronRight, Asterisk,
} from 'lucide-react';
import Services from './Services';
import Products from './Products';
import Contact from './Contact';
import OffersBanner from '../components/OffersBanner';
import { useSettings } from '../context/SettingsContext';
import { getWhatsAppUrl, isVideoSource } from '../lib/item';
import '../styles/Home.css';

const WHY_ROWS = [
  {
    title: 'Fully insured & vetted staff',
    text: 'Every cleaner is background-checked and trained before they ever step into your space. Your home is in safe hands.',
  },
  {
    title: 'Eco-friendly products',
    text: 'Safe, non-toxic and biodegradable formulas that protect your family, pets and the planet.',
  },
  {
    title: '100% satisfaction promise',
    text: 'Not happy with our work? Tell us within 24 hours and we will re-clean it for free.',
  },
  {
    title: 'WhatsApp booking',
    text: 'Pick your services, add them to your cart and book in one message. No long forms or phone tag.',
  },
  {
    title: 'Flexible scheduling',
    text: 'One-off deep cleans or regular visits — mornings, evenings and weekends that fit your life.',
  },
];

const Home = () => {
  const { settings } = useSettings();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Hero media (images or videos) come only from admin settings
  const slides = useMemo(() => {
    return [settings.heroImageBase64, settings.heroImage2, settings.heroImage3]
      .filter(Boolean)
      .map((src) => ({ src, isVideo: isVideoSource(src) }));
  }, [settings.heroImageBase64, settings.heroImage2, settings.heroImage3]);

  const slideCount = slides.length;
  const isCarousel = slideCount > 1;

  useEffect(() => {
    if (!isCarousel) return undefined;

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % slideCount);
    }, 6000);

    return () => clearInterval(interval);
  }, [isCarousel, slideCount]);

  // Keep the active slide valid if the admin changes images
  useEffect(() => {
    if (currentImageIndex >= slideCount) setCurrentImageIndex(0);
  }, [currentImageIndex, slideCount]);

  const showNextImage = () => setCurrentImageIndex((prev) => (prev + 1) % slideCount);
  const showPrevImage = () => setCurrentImageIndex((prev) => (prev - 1 + slideCount) % slideCount);

  const activePages = settings?.activePages || { home: true, products: true, services: true, contact: true };

  const stats = [
    { number: settings.stat1Number, label: settings.stat1Label },
    { number: settings.stat2Number, label: settings.stat2Label },
    { number: settings.stat3Number, label: settings.stat3Label },
    { number: settings.stat4Number, label: settings.stat4Label },
  ];

  const bookingUrl = getWhatsAppUrl(
    settings.whatsapp,
    "Hello Allo Cleaning! I'd like to book a cleaning service. Could you tell me more?"
  );

  const scrollTo = (sectionId) => (e) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);
    if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="home-page animate-fade-in">
      {/* 1. Hero — full-bleed media carousel with editorial overlay */}
      <header className="hero">
        <div className="hero-stage" aria-hidden="true">
          {slideCount > 0 ? (
            slides.map((slide, index) => (
              <div
                key={`${index}-${slide.isVideo ? 'v' : 'i'}`}
                className={`hero-slide${index === currentImageIndex ? ' is-active' : ''}`}
              >
                {slide.isVideo ? (
                  <video
                    className="hero-media hero-media--video"
                    src={slide.src}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload={index === 0 ? 'auto' : 'metadata'}
                  />
                ) : (
                  <>
                    {/* Blurred fill behind the sharp, uncropped image */}
                    <img className="hero-ambient" src={slide.src} alt="" />
                    <img
                      className="hero-media"
                      src={slide.src}
                      alt=""
                      draggable="false"
                      decoding="async"
                      loading={index === 0 ? 'eager' : 'lazy'}
                      fetchPriority={index === 0 ? 'high' : 'low'}
                    />
                  </>
                )}
              </div>
            ))
          ) : (
            <div className="hero-slide hero-slide--fallback is-active" />
          )}
          <div className="hero-overlay" />
        </div>

        <OffersBanner />

        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="hero-kicker">Cleaning studio — homes &amp; offices</p>
            <h1 className="hero-title">{settings.heroTitle}</h1>
            <p className="hero-desc">{settings.heroDescription}</p>

            <div className="hero-actions">
              <a href="#services-section" className="btn btn-light btn-lg" onClick={scrollTo('services-section')}>
                Explore services
                <ArrowRight size={16} />
              </a>
              <a href="#contact-section" className="btn btn-glass btn-lg" onClick={scrollTo('contact-section')}>
                Get a free quote
              </a>
            </div>

            <div className="hero-proof">
              <span className="hero-proof-num">{settings.stat1Number || '5,000+'}</span>
              <span className="hero-proof-text">
                happy customers
                <br />
                Eco-friendly · Insured · Re-clean guarantee
              </span>
            </div>
          </div>

          {isCarousel && (
            <div className="hero-controls">
              <div className="hero-progress">
                <span className="hero-index">
                  <b>{String(currentImageIndex + 1).padStart(2, '0')}</b> / {String(slideCount).padStart(2, '0')}
                </span>
                <div className="hero-dots" role="tablist" aria-label="Hero media">
                  {slides.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      role="tab"
                      aria-selected={index === currentImageIndex}
                      aria-label={`Show slide ${index + 1}`}
                      className={index === currentImageIndex ? 'is-active' : ''}
                      onClick={() => setCurrentImageIndex(index)}
                    />
                  ))}
                </div>
              </div>

              <div className="hero-arrows">
                <button type="button" onClick={showPrevImage} aria-label="Previous slide">
                  <ChevronLeft size={20} />
                </button>
                <button type="button" onClick={showNextImage} aria-label="Next slide">
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* 2. Cobalt stats band */}
      <section className="stats-band" aria-label="Allo Cleaning in numbers">
        <div className="container stats-band-grid">
          {stats.map((stat, index) => (
            <div className="stat-cell" key={index}>
              <span className="stat-idx">({String(index + 1).padStart(2, '0')})</span>
              <div className="stat-number">{stat.number}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Services */}
      {activePages.services && (
        <section id="services-section" className="section home-services">
          <div className="container">
            <div className="editorial-head">
              <div className="editorial-head-main">
                <span className="eyebrow">01 — Services</span>
                <h2 className="section-title">
                  Cleaning services for <span className="accent">every kind of mess</span>
                </h2>
              </div>
              <p className="editorial-head-side">
                Open any service to read the full details and book it straight on WhatsApp —
                no forms, no waiting.
              </p>
            </div>

            <Services embedded />
          </div>
        </section>
      )}

      {/* 4. Products — ink band with paper product tiles */}
      {activePages.products && (
        <section id="products-section" className="home-products">
          <div className="container">
            <div className="products-panel">
              <div className="editorial-head">
                <div className="editorial-head-main">
                  <span className="eyebrow">02 — The shop</span>
                  <h2 className="section-title">
                    Pro-grade supplies, <span className="accent">straight to your door</span>
                  </h2>
                </div>
                <p className="editorial-head-side">
                  The same products our teams swear by. Add to your cart and order in one tap on
                  WhatsApp.
                </p>
              </div>

              <Products embedded />
            </div>
          </div>
        </section>
      )}

      {/* 5. Why Allo — numbered index rows */}
      <section className="section why-section">
        <div className="container why-layout">
          <div className="why-intro">
            <span className="eyebrow">03 — The Allo standard</span>
            <h2 className="section-title">
              A spotless result, <span className="accent">without the stress</span>
            </h2>
            <p className="section-subtitle">
              We built Allo Cleaning around what people actually care about: people you can
              trust, booking that takes seconds, and a finish you can see in the light.
            </p>
            <a href="#contact-section" className="btn btn-dark" onClick={scrollTo('contact-section')}>
              Talk to our team
              <ArrowRight size={16} />
            </a>
          </div>

          <div className="why-rows">
            {WHY_ROWS.map((row, index) => (
              <article className="why-row" key={row.title}>
                <span className="why-num">{String(index + 1).padStart(2, '0')}</span>
                <div className="why-row-body">
                  <h3>{row.title}</h3>
                  <p>{row.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Cobalt CTA band */}
      <section className="home-cta">
        <div className="container cta-inner">
          <div className="cta-copy">
            <span className="cta-eyebrow">04 — Ready when you are</span>
            <h2>
              Let&rsquo;s make your space <em>shine.</em>
            </h2>
            <p>Send us a message on WhatsApp and get a clear, no-obligation quote today.</p>
          </div>
          <div className="cta-actions">
            <a href={bookingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-light btn-lg">
              <MessageCircle size={16} />
              Book on WhatsApp
            </a>
            {activePages.products && (
              <a href="#products-section" className="btn btn-glass btn-lg" onClick={scrollTo('products-section')}>
                Browse products
              </a>
            )}
          </div>
          <span className="cta-asterisk" aria-hidden="true">
            <Asterisk size={260} strokeWidth={0.7} />
          </span>
        </div>
      </section>

      {/* 7. Contact */}
      {activePages.contact && (
        <section id="contact-section" className="section home-contact">
          <div className="container">
            <Contact embedded />
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
