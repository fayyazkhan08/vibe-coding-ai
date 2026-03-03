import React from 'react';

const Testimonials = () => {
  return (
    <section className="section">
      <div className="container">
        <h2 className="title is-2">Testimonials</h2>
        <div className="columns is-multiline">
          <div className="column is-one-third">
            <div className="card">
              <div className="card-content">
                <p className="title is-4">John Doe</p>
                <p className="subtitle is-6">"This is a great product!"</p>
              </div>
            </div>
          </div>
          <div className="column is-one-third">
            <div className="card">
              <div className="card-content">
                <p className="title is-4">Jane Doe</p>
                <p className="subtitle is-6">"I love this product!"</p>
              </div>
            </div>
          </div>
          <div className="column is-one-third">
            <div className="card">
              <div className="card-content">
                <p className="title is-4">Bob Smith</p>
                <p className="subtitle is-6">"This product is amazing!"</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;