import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faGithub, 
  faLinkedin, 
  faInstagram, 
  faTwitter 
} from "@fortawesome/free-brands-svg-icons";
import { 
  faEnvelope, 
  faLocationDot, 
  faFileLines,
  faDownload,
  faPaperPlane
} from "@fortawesome/free-solid-svg-icons";
import emailjs from '@emailjs/browser';
import { MY_SERVICE_ID, MY_PUBLIC_ID, MY_TEMPLATE_ID } from "../emailconfig";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [formStatus, setFormStatus] = useState({
    submitting: false,
    submitted: false,
    error: false
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormStatus({ submitting: true, submitted: false, error: false });

    try {
      await emailjs.send(
        MY_SERVICE_ID,     
        MY_TEMPLATE_ID,   
        {
          from_name: formData.name,
          from_email: formData.email,
          subject: formData.subject,
          message: formData.message,
          email: formData.email,
        },
        MY_PUBLIC_ID
      );

      setFormStatus({ submitting: false, submitted: true, error: false });
      setFormData({ name: '', email: '', subject: '', message: '' });

      setTimeout(() => {
        setFormStatus(prev => ({ ...prev, submitted: false }));
      }, 3000);
    } catch (error) {
      console.error('EmailJS Error:', error);
      setFormStatus({ submitting: false, submitted: false, error: true });
    }
  };

  return (
    <section id="contact" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12 text-white">
          Get In <span className="text-blue-500">Touch</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <h3 className="text-xl font-semibold mb-6 text-blue-400">
              Contact Information
            </h3>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="flex-shrink-0 bg-blue-500/20 p-3 rounded-lg">
                  <FontAwesomeIcon icon={faEnvelope} className="w-6 h-6 text-blue-500" />
                </div>
                <div className="ml-4">
                  <p className="text-gray-300">Email</p>
                  <a 
                    href="mailto:kunwargur3@gmail.com" 
                    className="text-blue-500 hover:text-blue-400 transition-colors duration-300"
                  >
                    kunwargur3@gmail.com
                  </a>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0 bg-blue-500/20 p-3 rounded-lg">
                  <FontAwesomeIcon icon={faLocationDot} className="w-6 h-6 text-blue-500" />
                </div>
                <div className="ml-4">
                  <p className="text-gray-300">Location</p>
                  <p className="text-white">Punjab, India</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0 bg-blue-500/20 p-3 rounded-lg">
                  <FontAwesomeIcon icon={faFileLines} className="w-6 h-6 text-blue-500" />
                </div>
                <div className="ml-4">
                    <p className="text-gray-300">Resume</p>
                  <a
                    href="https://drive.google.com/file/d/16IDYHodCgK9teFMW9gg0yzM8HqHsdJmn/view?usp=sharing"
                    className="text-blue-500 hover:text-blue-400 transition-colors duration-300 flex items-center"
                  >
                    <span>Download CV</span>
                    <FontAwesomeIcon icon={faDownload} className="w-4 h-4 ml-2" />
                  </a>
                </div>
              </div>
            </div>
            <div className="mt-8">
              <h4 className="text-lg font-medium text-white mb-4">
                Connect With Me
              </h4>
              <div className="flex space-x-4">
                <a
                  href="https://github.com/Gurkunwar"
                  className="bg-slate-800 hover:bg-slate-700 text-white p-3 rounded-full transition-colors duration-300 hover:scale-110"
                  aria-label="GitHub"
                >
                  <FontAwesomeIcon icon={faGithub} className="text-xl" />
                </a>
                <a
                  href="https://linkedin.com/in/gurkunwar-singh"
                  className="bg-slate-800 hover:bg-slate-700 text-white p-3 rounded-full transition-colors duration-300 hover:scale-110"
                  aria-label="LinkedIn"
                >
                  <FontAwesomeIcon icon={faLinkedin} className="text-xl" />
                </a>
                <a
                  href="https://x.com/Kunwar609"
                  className="bg-slate-800 hover:bg-slate-700 text-white p-3 rounded-full transition-colors duration-300 hover:scale-110"
                  aria-label="Twitter"
                >
                  <FontAwesomeIcon icon={faTwitter} className="text-xl" />
                </a>
                <a
                  href="https://www.instagram.com/kunwar321_/"
                  className="bg-slate-800 hover:bg-slate-700 text-white p-3 rounded-full transition-colors duration-300 hover:scale-110"
                  aria-label="Instagram"
                >
                  <FontAwesomeIcon icon={faInstagram} className="text-xl" />
                </a>
              </div>
            </div>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-6 text-blue-400">
              Send Me a Message
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-gray-300 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-300"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-300"
                />
              </div>
              <div>
                <label htmlFor="subject" className="block text-gray-300 mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-300"
                />
              </div>
              <div>
                <label htmlFor="message" className="block text-gray-300 mb-2">
                  Message
                </label>
                <textarea
                  rows={5}
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-300"
                ></textarea>
              </div>
              <button
                type="submit"
                disabled={formStatus.submitting}
                className={`flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-all duration-300 w-full ${formStatus.submitting ? 'opacity-75 cursor-not-allowed' : ''}`}
              >
                {formStatus.submitting ? (
                  'Sending...'
                ) : (
                  <>
                    <span>Send Message</span>
                    <FontAwesomeIcon icon={faPaperPlane} />
                  </>
                )}
              </button>
              {formStatus.submitted && (
                <div className="p-3 bg-green-500/10 text-green-400 rounded-lg text-center">
                  Message sent successfully!
                </div>
              )}
              {formStatus.error && (
                <div className="p-3 bg-red-500/10 text-red-400 rounded-lg text-center">
                  Error sending message. Please try again.
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
