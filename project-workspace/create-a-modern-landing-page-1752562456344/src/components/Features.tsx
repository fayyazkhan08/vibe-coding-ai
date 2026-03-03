import React from 'react';
import CTA from './CTA';

const Features = () => {
  return (
    <section className="features">
      <div className="container">
        <h2 className="title">Features</h2>
        <p className="subtitle">This is a section that highlights the features of our product.</p>
        <div className="features-grid">
          <div className="feature">
            <i className="fas fa-lock"></i>
            <h3>Security</h3>
            <p>This is a feature that highlights the security of our product.</p>
          </div>
          <div className="feature">
            <i className="fas fa-rocket"></i>
            <h3>Speed</h3>
            <p>This is a feature that highlights the speed of our product.</p>
          </div>
          <div className="feature">
            <i className="fas fa-cog"></i>
            <h3>Customization</h3>
            <p>This is a feature that highlights the customization options of our product.</p>
          </div>
        </div>
        <CTA />
      </div>
    </section>
  );
};

export default Features;