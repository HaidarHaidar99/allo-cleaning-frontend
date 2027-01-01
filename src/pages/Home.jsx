import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles, Shield, Award, Smile, CheckCircle, ArrowRight, Leaf,
  MessageCircle, ShoppingBag, ShieldCheck, ChevronLeft, ChevronRight, SprayCan,
} from 'lucide-react';
import Services from './Services';
import Products from './Products';
import Contact from './Contact';
import OffersBanner from '../components/OffersBanner';
import { useSettings } from '../context/SettingsContext';
import { getWhatsAppUrl, isVideoSource } from '../lib/item';
import '../styles/Home.css';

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
    { icon: <Smile size={20} />, number: settings.stat1Number, label: settings.stat1Label },
    { icon: <CheckCircle size={20} />, number: settings.stat2Number, label: settings.stat2Label },
    { icon: <Shield size={20} />, number: settings.stat3Number, label: settings.stat3Label },
    { icon: <Award size={20} />, number: settings.stat4Number, label: settings.stat4Label },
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
      {/* 1. Hero — full-bleed background carousel */}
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
          {slideCount === 0 && (
            <div className="hero-bubbles">
              <span />
              <span />
              <span />
              <span />
            </div>
          )}
        </div>

        <OffersBanner />

        <div className="container hero-inner">
          <div className="hero-copy">
            <h1 className="hero-title">{settings.heroTitle}</h1>
            <p className="hero-desc">{settings.heroDescription}</p>

            <div className="hero-actions">
              <a href="#services-section" className="btn btn-light btn-lg" onClick={scrollTo('services-section')}>
                Explore services
                <ArrowRight size={18} />
              </a>
              <a href="#products-section" className="btn btn-glass btn-lg" onClick={scrollTo('products-section')}>
                View products
              </a>
            </div>

            <div className="hero-proof">
              <div className="hero-thumbs" aria-hidden="true">
                <span><Sparkles size={16} /></span>
                <span><Leaf size={16} /></span>
                <span><ShieldCheck size={16} /></span>
              </div>
              <p>
                <strong>{settings.stat1Number || '5,000+'} happy customers</strong>
                <span>Eco-friendly products · Insured team · Free re-clean guarantee</span>
              </p>
            </div>
          </div>

          {isCarousel && (
            <div className="hero-controls">
              <div className="hero-dots" role="tablist" aria-label="Hero media">
                {slides.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    role="tab"
                    aria-selected={index === currentImageIndex}
                    aria-label={`Show image ${index + 1}`}
                    className={index === currentImageIndex ? 'is-active' : ''}
                    onClick={() => setCurrentImageIndex(index)}
                  />
                ))}
              </div>

              <div className="hero-arrows">
                <button type="button" onClick={showPrevImage} aria-label="Previous image">
                  <ChevronLeft size={20} />
                </button>
                <button type="button" onClick={showNextImage} aria-label="Next image">
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* 2. Stats */}
      <section className="home-stats" aria-label="Allo Cleaning in numbers">
        <div className="container">
          <div className="stats-panel">
            {stats.map((stat, index) => (
              <div className="stat-item" key={index}>
                <span className="stat-icon">{stat.icon}</span>
                <div>
                  <div className="stat-number">{stat.number}</div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Services */}
      {activePages.services && (
        <section id="services-section" className="section home-services">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">
                <Sparkles size={13} />
                What we do
              </span>
              <h2 className="section-title">
                Cleaning services for <span className="accent">every kind of mess</span>
              </h2>
              <p className="section-subtitle">
                Open any service to see everything that is included, then book it straight on WhatsApp — no forms, no waiting.
              </p>
            </div>

            <Services embedded />
          </div>
        </section>
      )}

      {/* 4. Products */}
      {activePages.products && (
        <section id="products-section" className="section home-products">
          <div className="container">
            <div className="products-panel">
              <div className="section-head">
                <span className="eyebrow">
                  <ShoppingBag size={13} />
                  The shop
                </span>
                <h2 className="section-title">
                  Pro-grade supplies, <span className="accent">straight to your door</span>
                </h2>
                <p className="section-subtitle">
                  The same products our teams swear by. Add to your cart and order in one tap on WhatsApp.
                </p>
              </div>

              <Products embedded />
            </div>
          </div>
        </section>
      )}

      {/* 5. CTA band — spray mist, then a squeegee wipes the panel clean */}
      <section className="home-cta">
        <div className="container">
          <div className="cta-panel">
            <div className="cta-clean" aria-hidden="true">
              <div className="cta-fog" />
              <div className="cta-spray">
                <i /><i /><i /><i /><i /><i />
              </div>
              <div className="cta-squeegee">
                <span className="cta-squeegee-head">
                  <SprayCan size={15} />
                </span>
                <span className="cta-squeegee-bar" />
              </div>
            </div>

            <div className="cta-copy">
              <span className="cta-eyebrow">Ready when you are</span>
              <h2>Let&rsquo;s make your space <span>shine.</span></h2>
              <p>Send us a message on WhatsApp and get a clear, no-obligation quote today.</p>
            </div>
            <div className="cta-actions">
              <a href={bookingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-lg cta-btn-main">
                <MessageCircle size={18} />
                Book on WhatsApp
              </a>
              {activePages.products && (
                <a href="#products-section" className="btn btn-lg cta-btn-alt" onClick={scrollTo('products-section')}>
                  Browse products
                </a>
              )}
            </div>
          </div>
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
