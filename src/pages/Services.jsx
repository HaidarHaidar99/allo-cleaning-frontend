import React from 'react';
import { Sparkles } from 'lucide-react';
import CatalogBrowser from '../components/CatalogBrowser';
import '../styles/Services.css';

const Services = ({ embedded = false }) => {
  if (embedded) {
    return <CatalogBrowser kind="service" preview />;
  }

  return (
    <div className="catalog-page animate-fade-in">
      <div className="container">
        <header className="page-head">
          <span className="eyebrow">
            <Sparkles size={13} />
            Our services
          </span>
          <h1 className="page-title">
            Cleaning services, <span className="accent">made simple</span>
          </h1>
          <p className="page-sub">
            From a quick home refresh to a full office deep clean — pick what fits your
            space and book it in seconds on WhatsApp.
          </p>
        </header>

        <CatalogBrowser kind="service" />
      </div>
    </div>
  );
};

export default Services;
