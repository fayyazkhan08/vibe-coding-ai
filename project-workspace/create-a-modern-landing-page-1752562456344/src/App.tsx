import React from 'react';
import Hero from './components/Hero';
import Header from './components/Header';
import Features from './components/Features';
import Testimonials from './components/Testimonials';
import Footer from './components/Footer';

const App = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Hero />
      <Header />
      <Features />
      <Testimonials />
      <Footer />
    </div>
  );
};

export default App;