import React from "react";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 py-4 ">
      <div className="container mx-auto text-center text-sm">
        <p>
          © {new Date().getFullYear()} Power Pulse. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
