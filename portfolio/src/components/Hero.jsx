import React, { useState, useEffect } from "react";
import "../assets/styles/hero.css";

const Hero = () => {
  const [typedText, setTypedText] = useState("");
  const fullText =
    "I'm a Full Stack Developer and AI Enthusiast who loves to build innovative solutions that push the boundaries of what's possible.";
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    let currentIndex = 0;
    const typingSpeed = 50; // milliseconds between characters

    const typeWriter = () => {
      if (currentIndex < fullText.length) {
        setTypedText(fullText.substring(0, currentIndex + 1));
        currentIndex++;
        setTimeout(typeWriter, typingSpeed);
      } else {
        // Start blinking cursor after typing completes
        const interval = setInterval(() => {
          setShowCursor((prev) => !prev);
        }, 500); // Blink every 500ms

        return () => clearInterval(interval);
      }
    };

    // Start typing animation
    typeWriter();

    return () => {
      currentIndex = fullText.length; // Stop the typing animation
    };
  }, []);

  return (
    <section
      id="home"
      className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto text-center">
        <div className="terminal mb-8 mx-auto max-w-3xl text-left">
          <div className="terminal-header">
            <div className="terminal-button terminal-red"></div>
            <div className="terminal-button terminal-yellow"></div>
            <div className="terminal-button terminal-green"></div>
          </div>
          <div className="code-font text-sm sm:text-base">
            <div className="text-green-400">$ whoami</div>
            <div className="text-blue-400 mt-2" id="typing-text">
              {typedText}
              <span
                className={`cursor ${!showCursor ? "opacity-0" : ""}`}
              ></span>
            </div>
          </div>
        </div>
        {/* Rest of your component remains the same */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4">
          <span className="text-blue-500">Gurkunwar Singh</span>
        </h1>
        <p className="text-xl sm:text-2xl md:text-3xl text-gray-300 mb-8">
          Full Stack Wizard & AI Visionary
        </p>
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <span className="tech-pill bg-blue-900/50 text-blue-300 px-4 py-2 rounded-full text-sm">
            React
          </span>
          <span className="tech-pill bg-green-900/50 text-green-300 px-4 py-2 rounded-full text-sm">
            Node.js
          </span>
          <span className="tech-pill bg-purple-900/50 text-purple-300 px-4 py-2 rounded-full text-sm">
            Django
          </span>
          <span className="tech-pill bg-yellow-900/50 text-yellow-300 px-4 py-2 rounded-full text-sm">
            Java
          </span>
          <span className="tech-pill bg-red-900/50 text-red-300 px-4 py-2 rounded-full text-sm">
            Spring Boot
          </span>
        </div>
        <div className="flex justify-center space-x-4">
          <a
            href="#projects"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
          >
            View Projects
          </a>
          <a
            href="#contact"
            className="bg-transparent border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white font-medium py-2 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
          >
            Contact Me
          </a>
        </div>
      </div>
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
        <svg
          className="w-6 h-6 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          ></path>
        </svg>
      </div>
    </section>
  );
};

export default Hero;
