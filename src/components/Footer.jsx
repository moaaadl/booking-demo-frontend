import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="w-full py-8 text-slate-500 text-xs text-center border-t border-gray-100 bg-white mt-auto">
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between px-6">
        <p className="mb-4 md:mb-0">
          &copy; {new Date().getFullYear()} Eventify. Precision Editorial.
        </p>
        <div className="flex items-center gap-6">
          <Link to="#" className="hover:text-slate-800 transition-colors">Politique de confidentialité</Link>
          <Link to="#" className="hover:text-slate-800 transition-colors">Conditions d'utilisation</Link>
          <Link to="#" className="hover:text-slate-800 transition-colors">Support</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
