import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="columns">
          <div className="column is-one-third">
            <p className="title is-4">About Us</p>
            <p className="subtitle is-6">This is a modern landing page built with React, TypeScript, and Tailwind CSS.</p>
          </div>
          <div className="column is-one-third">
            <p className="title is-4">Social Media</p>
            <ul>
              <li>
                <a href="#" className="icon-facebook">
                  Facebook
                </a>
              </li>
              <li>
                <a href="#" className="icon-twitter">
                  Twitter
                </a>
              </li>
              <li>
                <a href="#" className="icon-instagram">
                  Instagram
                </a>
              </li>
            </ul>
          </div>
          <div className="column is-one-third">
            <p className="title is-4">Copyright</p>
            <p className="subtitle is-6">2023 Landing Page. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;