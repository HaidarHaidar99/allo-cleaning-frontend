import React from 'react';
import { ShoppingBag } from 'lucide-react';
import CatalogBrowser from '../components/CatalogBrowser';
import '../styles/Services.css';

const Products = ({ embedded = false }) => {
  if (embedded) {
    return <CatalogBrowser kind="product" preview />;
  }

  return (
    <div className="catalog-page animate-fade-in">
      <div className="container">
        <header className="page-head">
          <span className="eyebrow">
            <ShoppingBag size={13} />
            The shop
          </span>
          <h1 className="page-title">
            Pro-grade products for a <span className="accent">spotless home</span>
          </h1>
          <p className="page-sub">
            The same trusted supplies our cleaning teams use every day. Add what you need
            to your cart and order in one tap on WhatsApp.
          </p>
        </header>

        <CatalogBrowser kind="product" />
      </div>
    </div>
  );
};

export default Products;
