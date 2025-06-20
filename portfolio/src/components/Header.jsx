import React, { useState } from "react";
import { NAVBAR_LIST } from "../assets/constants";
import "../assets/styles/header.css";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/80 border-b border-slate-800">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="text-xl font-bold text-blue-500 code-font ml-12">
              <span className="text-white">&lt;</span>
              GS
              <span className="text-white">/&gt;</span>
            </div>
          </div>
          <div className="hidden md:block">
            <div className="mr-16 flex items-baseline space-x-4">
              <a
                href="#home"
                className="nav-link px-3 py-2 text-sm font-medium text-white"
              >
                Home
              </a>
              <a
                href="#about"
                className="nav-link px-3 py-2 text-sm font-medium text-gray-300 hover:text-white"
              >
                About
              </a>
              <a
                href="#skills"
                className="nav-link px-3 py-2 text-sm font-medium text-gray-300 hover:text-white"
              >
                Skills
              </a>
              <a
                href="#projects"
                className="nav-link px-3 py-2 text-sm font-medium text-gray-300 hover:text-white"
              >
                Project
              </a>
              <a
                href="#contact"
                className="nav-link px-3 py-2 text-sm font-medium text-gray-300 hover:text-white"
              >
                Contact
              </a>
            </div>
          </div>
          <div className="md:hidden">
            <button
              id="mobile-menu-button"
              className="text-gray-400 hover:text-white focus:outline-none"
              onClick={toggleMenu}
              aria-expanded={isMenuOpen}
              aria-label="Toggle menu"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                ></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        id="mobile-menu"
        className={`${
          isMenuOpen ? "block" : "hidden"
        } md:hidden bg-slate-900/95 backdrop-blur-md border-b border-slate-800`}
      >
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          <a
            href="#home"
            className="block px-3 py-2 text-base font-medium text-white"
            onClick={toggleMenu}
          >
            Home
          </a>
          <a
            href="#about"
            className="block px-3 py-2 text-base font-medium text-gray-300 hover:text-white"
            onClick={toggleMenu}
          >
            About
          </a>
          <a
            href="#skills"
            className="block px-3 py-2 text-base font-medium text-gray-300 hover:text-white"
            onClick={toggleMenu}
          >
            Skills
          </a>
          <a
            href="#project"
            className="block px-3 py-2 text-base font-medium text-gray-300 hover:text-white"
            onClick={toggleMenu}
          >
            Project
          </a>
          <a
            href="#contact"
            className="block px-3 py-2 text-base font-medium text-gray-300 hover:text-white"
            onClick={toggleMenu}
          >
            Contact
          </a>
        </div>
      </div>
    </nav>
  );
};

export default Header;
