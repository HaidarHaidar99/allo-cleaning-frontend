import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BadgeCheck, CalendarCheck, Check, ChevronRight,
  Leaf, MessageCircle, ShieldCheck, Sparkles, Star, AlertCircle, RotateCcw,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { getServices } from '../lib/api';
import { FALLBACK_IMAGE, getItemImage, openWhatsApp } from '../lib/item';
import ServiceCard from '../components/ServiceCard';
import '../styles/Services.css';
import '../styles/ServiceDetail.css';

const INCLUDED = [
  'Vetted, background-checked professionals',
  'Eco-friendly products safe for kids and pets',
  'All equipment and supplies brought by our team',
  'Free re-clean if you are not happy within 24 hours',
];

const STEPS = [
  {
    title: 'Tell us about your space',
    text: 'Send a message with the service you need, the size of the space and any focus areas.',
  },
  {
    title: 'Get your quote and time slot',
    text: 'We confirm the price and pick a day and time that fits your schedule.',
  },
  {
    title: 'Relax while we clean',
    text: 'Our fully equipped, insured team arrives on time and leaves the place spotless.',
  },
];

const ServiceDetail = () => {
  const { serviceId } = useParams();
  const { settings } = useSettings();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    getServices()
      .then((data) => {
        if (cancelled) return;
        setServices(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Error fetching service details:', err);
        setError('We could not load this service right now.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [reloadKey]);

  if (loading) {
    return (
      <div className="container">
        <div className="loading-spinner-wrapper">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="empty-state" style={{ marginTop: '48px' }}>
          <div className="empty-state-icon">
            <AlertCircle size={30} />
          </div>
          <h3>Something went wrong</h3>
          <p>{error} Please check your connection and try again.</p>
          <div className="empty-state-actions">
            <button type="button" className="btn btn-primary btn-small" onClick={() => setReloadKey((k) => k + 1)}>
              <RotateCcw size={15} />
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const service = services.find((item) => String(item.id) === String(serviceId));

  if (!service) {
    return (
      <div className="container">
        <div className="empty-state" style={{ marginTop: '48px' }}>
          <div className="empty-state-icon">
            <Sparkles size={30} />
          </div>
          <h3>Service not found</h3>
          <p>This service may have been removed or is no longer available. Browse our other services instead.</p>
          <div className="empty-state-actions">
            <Link to="/#services-section" className="btn btn-primary btn-small">
              All services
            </Link>
            <Link to="/" className="btn btn-outline btn-small">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const otherServices = services.filter((item) => item.id !== service.id).slice(0, 2);

  const enquireMessage = `Hello Allo Cleaning,

I would like to request the following service:

Service: ${service.name}

Description:
${service.description}

Please share the price and the next available time.

Thank you.`;

  const handleEnquire = () => openWhatsApp(settings.whatsapp, enquireMessage);

  return (
    <div className="service-detail animate-fade-in">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="sd-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link to="/services">Services</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{service.name}</span>
        </nav>

        {/* Hero: big image + full description + actions */}
        <section className="sd-hero">
          <div className="sd-hero-copy">
            <span className="eyebrow">
              <Sparkles size={13} />
              Service
            </span>
            <h1 className="sd-title">{service.name}</h1>
            <p className="sd-desc">{service.description}</p>

            <div className="sd-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={handleEnquire}>
                <MessageCircle size={18} />
                Enquire on WhatsApp
              </button>
              <Link to="/contact" className="btn btn-outline btn-lg">
                Get a free quote
                <ArrowRight size={17} />
              </Link>
            </div>

            <ul className="sd-trust">
              <li><ShieldCheck size={17} /> Insured &amp; vetted team</li>
              <li><Leaf size={17} /> Eco-friendly products</li>
              <li><BadgeCheck size={17} /> Satisfaction guaranteed</li>
            </ul>
          </div>

          <div className="sd-hero-media">
            <img
              src={getItemImage(service)}
              alt={service.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
            />
            <span className="sd-hero-badge">
              <Star size={14} fill="currentColor" />
              Professional service
            </span>
          </div>
        </section>

        {/* What's included */}
        <section className="sd-section sd-included">
          <div className="sd-included-head">
            <span className="eyebrow">
              <Check size={13} />
              What&rsquo;s included
            </span>
            <h2 className="section-title">
              Every booking comes with the <span className="accent">Allo standard</span>
            </h2>
          </div>

          <ul className="sd-included-grid">
            {INCLUDED.map((item) => (
              <li key={item}>
                <span className="sd-check" aria-hidden="true"><Check size={16} strokeWidth={2.8} /></span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <section className="sd-section sd-how">
          <div className="section-head">
            <span className="eyebrow">
              <CalendarCheck size={13} />
              How it works
            </span>
            <h2 className="section-title">
              From message to <span className="accent">spotless</span> in three steps
            </h2>
          </div>

          <ol className="sd-steps">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <span className="sd-step-num">0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* CTA band */}
        <section className="sd-cta">
          <div className="sd-cta-copy">
            <h2>
              Ready to book <span>{service.name}</span>?
            </h2>
            <p>Send us a quick message and we will confirm your quote and time slot today.</p>
          </div>
          <div className="sd-cta-actions">
            <button type="button" className="btn btn-light btn-lg" onClick={handleEnquire}>
              <MessageCircle size={18} />
              Book on WhatsApp
            </button>
            <Link to="/services" className="btn btn-glass btn-lg">
              <ArrowLeft size={17} />
              All services
            </Link>
          </div>
          <div className="sd-cta-orbs" aria-hidden="true"><span /><span /><span /></div>
        </section>

        {/* Other services */}
        {otherServices.length > 0 && (
          <section className="sd-section sd-others">
            <div className="sd-others-head">
              <h2 className="section-title">Other services you might like</h2>
              <Link to="/services" className="sd-others-link">
                View all
                <ArrowRight size={16} />
              </Link>
            </div>
            <div className="catalog-grid catalog-grid--services">
              {otherServices.map((item) => (
                <ServiceCard key={item.id} service={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ServiceDetail;
