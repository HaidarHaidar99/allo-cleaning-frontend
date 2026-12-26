import React, { useState } from 'react';
import { Phone, Mail, MapPin, Send, MessageSquare, Check, ArrowUpRight, AlertCircle } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { API_BASE_URL } from '../config';
import '../styles/Contact.css';

const Contact = ({ embedded = false }) => {
  const { settings } = useSettings();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const response = await fetch(`${API_BASE_URL}/forms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit the form. Please try again.');
      }

      setSuccess(true);
      setFormData({
        fullName: '',
        email: '',
        phoneNumber: '',
        message: '',
      });
    } catch (err) {
      console.error('Contact form error:', err);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const TitleTag = embedded ? 'h2' : 'h1';
  const titleClass = embedded ? 'section-title' : 'page-title';

  const content = (
    <div className="contact-wrap">
      {/* Intro + direct contact channels */}
      <div className="contact-intro">
        <span className="eyebrow">
          <MessageSquare size={13} />
          Get in touch
        </span>
        <TitleTag className={titleClass}>{settings.contactTitle}</TitleTag>
        <p className="contact-lead">{settings.contactDescription}</p>

        <div className="contact-cards">
          {settings.phone && (
            <a className="contact-card" href={`tel:${String(settings.phone).replace(/[^\d+]/g, '')}`}>
              <span className="contact-card-icon">
                <Phone size={19} />
              </span>
              <span className="contact-card-text">
                <small>Call us</small>
                <strong>{settings.phone}</strong>
                <em>Mon–Sat, 8am–8pm</em>
              </span>
              <ArrowUpRight size={17} className="contact-card-arrow" />
            </a>
          )}

          {settings.email && (
            <a className="contact-card" href={`mailto:${settings.email}`}>
              <span className="contact-card-icon is-lime">
                <Mail size={19} />
              </span>
              <span className="contact-card-text">
                <small>Email support</small>
                <strong>{settings.email}</strong>
                <em>Replies within 24 hours</em>
              </span>
              <ArrowUpRight size={17} className="contact-card-arrow" />
            </a>
          )}

          {settings.address && (
            <div className="contact-card is-static">
              <span className="contact-card-icon is-dark">
                <MapPin size={19} />
              </span>
              <span className="contact-card-text">
                <small>Visit us</small>
                <strong>{settings.address}</strong>
                <em>We serve homes &amp; offices citywide</em>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Message form */}
      <div className="contact-form-card">
        <div className="contact-form-head">
          <h3>Send us a message</h3>
          <p>Tell us about your space and we will get back to you within 24 hours.</p>
        </div>

        {success && (
          <div className="alert alert-success" role="status">
            <Check size={18} />
            <span>Your message has been sent! We will contact you soon.</span>
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="contact-form">
          <div className="field-row">
            <div className="field">
              <label className="field-label" htmlFor="fullName">Full name</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="field-input"
                placeholder="Jane Doe"
                autoComplete="name"
                required
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="email">Email address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="field-input"
                placeholder="jane@email.com"
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="phoneNumber">Phone number</label>
            <input
              type="tel"
              id="phoneNumber"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              className="field-input"
              placeholder="+1 555 000 0000"
              autoComplete="tel"
              required
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="message">Your message</label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              className="field-input"
              placeholder="Tell us what you need cleaned, how big the space is, and when works for you..."
              rows="5"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
            {loading ? 'Sending...' : 'Send message'}
            {!loading && <Send size={17} />}
          </button>
        </form>
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <div className="contact-page animate-fade-in">
      <div className="container">{content}</div>
    </div>
  );
};

export default Contact;
