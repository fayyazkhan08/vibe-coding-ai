import React from 'react';

const Features = () => {
  return (
    <section className="section">
      <div className="container">
        <h2 className="title is-2">Features</h2>
        <div className="columns is-multiline">
          <div className="column is-one-third">
            <div className="card">
              <div className="card-content">
                <p className="title is-4">Feature 1</p>
                <p className="subtitle is-6">Description of feature 1</p>
              </div>
            </div>
          </div>
          <div className="column is-one-third">
            <div className="card">
              <div className="card-content">
                <p className="title is-4">Feature 2</p>
                <p className="subtitle is-6">Description of feature 2</p>
              </div>
            </div>
          </div>
          <div className="column is-one-third">
            <div className="card">
              <div className="card-content">
                <p className="title is-4">Feature 3</p>
                <p className="subtitle is-6">Description of feature 3</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;