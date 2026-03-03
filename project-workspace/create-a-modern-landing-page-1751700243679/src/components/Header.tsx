import React from 'react';

const Header = () => {
  return (
    <nav className="navbar is-fixed-top">
      <div className="container">
        <div className="navbar-brand">
          <a className="navbar-item" href="#">
            Logo
          </a>
        </div>
        <div className="navbar-menu">
          <div className="navbar-end">
            <a className="navbar-item" href="#">
              Features
            </a>
            <a className="navbar-item" href="#">
              Testimonials
            </a>
            <a className="navbar-item" href="#">
              Contact
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Header;