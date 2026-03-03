import React from 'react';
import CTA from './CTA';

const Hero = () => {
  return (
    <section className="hero is-fullheight is-bold">
      <div className="hero-body">
        <div className="container">
          <h1 className="title is-1">Welcome to our landing page</h1>
          <p className="subtitle is-3">This is a modern landing page built with React, TypeScript, and Tailwind CSS.</p>
          <CTA />
        </div>
      </div>
    </section>
  );
};

export default Hero;