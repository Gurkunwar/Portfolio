import React from "react";

const Footer = () => {
  return (
    <footer className="py-8 px-4 sm:px-6 lg:px-8 bg-slate-900 border-t border-slate-800">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="text-xl font-bold text-blue-500 code-font mb-4 md:mb-0">
            <span className="text-white">&lt;</span>
            Gurkunwar Singh
            <span className="text-white">/&gt;</span>
          </div>
          <div className="text-gray-400 text-sm">
            &#169; 2025 Gurkunwar Singh. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
