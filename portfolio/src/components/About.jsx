import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGithub,
  faLinkedin,
  faTwitter,
} from "@fortawesome/free-brands-svg-icons";

const About = () => {
  return (
    <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12 text-white">
          About &nbsp;
          <span className="text-blue-500">Me</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="order-2 md:order-1">
            <h3 className="text-2xl font-bold text-blue-500 mb-4">
              Future-ready Full Stack Wizard
            </h3>
            <p className="text-gray-300 mb-6">
              I blend deep academic research with bold software innovation.
              Whether it's crafting real-time collaborative apps with MERN,
              building AI-powered Django marketplaces for farmers, or exploring
              galactic redshift with machine learning — I'm always coding at the
              edge of possibility.
            </p>
            <p className="text-gray-300 mb-6">
              I thrive in both frontend finesse (React, Tailwind) and backend
              brains (Node.js, Django, Spring Boot, MySQL, Java). GitHub is my
              playground, and I'm constantly sharpening my skills in Git, MySQL,
              and Java file handling — all while gearing up to crush SDE
              interviews.
            </p>
            <div className="flex space-x-4 mt-8">
              <a
                href="https://github.com/Gurkunwar"
                className="text-gray-400 hover:text-white transition-colors duration-300"
              >
                <FontAwesomeIcon icon={faGithub} className="text-2xl" />
              </a>
              <a
                href="https://linkedin.com/in/gurkunwar-singh"
                className="text-gray-400 hover:text-white transition-colors duration-300"
              >
                <FontAwesomeIcon icon={faLinkedin} className="text-2xl" />
              </a>
              <a
                href="https://x.com/Kunwar609"
                className="text-gray-400 hover:text-white transition-colors duration-300"
              >
                <FontAwesomeIcon icon={faTwitter} className="text-2xl" />
              </a>
            </div>
          </div>
          <div className="order-1 md:order-2 flex justify-center">
            <div className="relative w-64 h-64 md:w-80 md:h-80">
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 animate-pulse"></div>
                <div className="absolute inset-2 rounded-full bg-slate-900 flex items-center justify-center">
                    <div className="text-6xl">👨‍💻</div>
                </div>
                <div className="absolute -top-4 -right-4 bg-yellow-500 rounded-full p-3 shadow-lg">
                    <svg className="w-6 h-6 text-slate-900" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z"></path>
                    </svg>
                </div>
                <div className="absolute -bottom-4 -left-4 bg-blue-500 rounded-full p-3 shadow-lg">
                    <svg className="w-6 h-6 text-slate-900" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" clipRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z"></path>
                    </svg>
                </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
