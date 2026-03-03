import React from 'react';

const Testimonials = () => {
  return (
    <section className="testimonials">
      <div className="container">
        <h2 className="title">Testimonials</h2>
        <p className="subtitle">This is a section that highlights what our customers say about us.</p>
        <div className="testimonials-grid">
          <div className="testimonial">
            <img src="assets/images/testimonial-1.jpg" alt="Testimonial 1" />
            <p>"This is a testimonial that highlights the benefits of our product."</p>
            <h3>John Doe</h3>
          </div>
          <div className="testimonial">
            <img src="assets/images/testimonial-2.jpg" alt="Testimonial 2" />
            <p>"This is a testimonial that highlights the benefits of our product."</p>
            <h3>Jane Doe</h3>
          </div>
          <div className="testimonial">
            <img src="assets/images/testimonial-3.jpg" alt="Testimonial 3" />
            <p>"This is a testimonial that highlights the benefits of our product."</p>
            <h3>Bob Smith</h3>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;