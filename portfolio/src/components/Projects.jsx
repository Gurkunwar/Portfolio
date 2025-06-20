import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import { faGlobe } from "@fortawesome/free-solid-svg-icons";

const Projects = () => {
  // Initial projects data with GitHub and website links
  const initialProjects = [
    {
      id: 1,
      title: "Real-Time Collaborative App",
      description: "A MERN stack application enabling real-time collaboration with WebSockets and React.",
      tags: ["React", "Node.js", "MongoDB", "Socket.io"],
      gradient: "from-blue-600 to-purple-600",
      githubLink: "https://github.com/Gurkunwar/Text_Editor",
      websiteLink: "https://realtime-collab-app.vercel.app",
      icon: (
        <svg className="w-20 h-20 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
        </svg>
      )
    },
    {
      id: 2,
      title: "AI-Powered Farmers Marketplace",
      description: "Django-based platform connecting farmers with buyers using AI for crop recommendations.",
      tags: ["Django", "Python", "TensorFlow", "PostgreSQL"],
      gradient: "from-green-600 to-teal-600",
      githubLink: "https://github.com/Gurkunwar/agriMarket",
      websiteLink: "https://farmers-marketplace.herokuapp.com",
      icon: (
        <svg className="w-20 h-20 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
      )
    },
    {
      id: 3,
      title: "WhiteBoard App",
      description: "User-Friendly freehand drawing whiteboard with many usable tools.",
      tags: ["React", "Rough.js", "Redux", "Tailwind"],
      gradient: "from-purple-600 to-pink-600",
      githubLink: "https://github.com/Gurkunwar/Whiteboard-App",
      websiteLink: "https://whiteboard-app-bay.vercel.app/",
      icon: (
        <svg className="w-20 h-20 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"></path>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"></path>
        </svg>
      )
    }
  ];

  // Additional projects to load
  const moreProjects = [
    {
      id: 4,
      title: "E-commerce Platform",
      description: "Full-featured online store with payment integration and inventory management.",
      tags: ["React", "Node.js", "MongoDB", "Stripe"],
      gradient: "from-yellow-600 to-orange-600",
      githubLink: "https://github.com/Gurkunwar/mern-estate",
      websiteLink: "https://ecommerce-store.example.com",
      icon: (
        <svg className="w-20 h-20 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
        </svg>
      )
    },
    {
      id: 5,
      title: "Task Management System",
      description: "Productivity app with team collaboration features and time tracking.",
      tags: ["React", "Firebase", "Tailwind", "Redux"],
      gradient: "from-indigo-600 to-blue-600",
      githubLink: "https://github.com/yourusername/task-manager",
      websiteLink: "https://task-manager.web.app",
      icon: (
        <svg className="w-20 h-20 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
        </svg>
      )
    }
  ];

  const [visibleProjects, setVisibleProjects] = useState(initialProjects);
  const [showLoadMore, setShowLoadMore] = useState(true);

  const loadMoreProjects = () => {
    setVisibleProjects([...visibleProjects, ...moreProjects]);
    setShowLoadMore(false);
  };

  return (
    <section id="projects" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-4 text-white">
          My <span className="text-blue-500">Projects</span>
        </h2>
        <p className="text-gray-400 text-center mb-12 max-w-2xl mx-auto">
          Explore some of my recent work that showcases my skills in full-stack
          development and AI integration.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {visibleProjects.map((project) => (
            <div 
              key={project.id}
              className="project-card group bg-slate-800 rounded-xl overflow-hidden shadow-lg border border-slate-700 transition-all duration-400 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:-translate-y-2 hover:shadow-xl hover:shadow-blue-900/20 hover:border-blue-500/50"
            >
              <div className={`h-48 bg-gradient-to-r ${project.gradient} flex items-center justify-center group-hover:opacity-90 transition-all duration-400`}>
                <div className="group-hover:scale-110 transition-transform duration-400">
                  {project.icon}
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors duration-400">
                  {project.title}
                </h3>
                <p className="text-gray-400 mb-4 group-hover:text-gray-300 transition-colors duration-400">
                  {project.description}
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tags.map((tag, index) => (
                    <span 
                      key={index}
                      className="text-xs bg-blue-900/50 text-blue-300 px-2 py-1 rounded group-hover:bg-blue-800/70 group-hover:text-blue-200 transition-all duration-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex justify-between">
                  <a
                    href={project.websiteLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:text-blue-400 duration-300 flex items-center group-hover:translate-x-1 transition-transform duration-400"
                  >
                    <span>View Project</span>
                    <svg
                      className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform duration-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M14 5l7 7m0 0l-7 7m7-7H3"
                      ></path>
                    </svg>
                  </a>
                  <div className="flex space-x-4">
                    <a
                      href={project.websiteLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-white duration-300 group-hover:scale-110 transition-transform duration-400"
                      aria-label="Live Demo"
                    >
                      <FontAwesomeIcon icon={faGlobe} className="text-2xl" />
                    </a>
                    <a
                      href={project.githubLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-white duration-300 group-hover:scale-110 transition-transform duration-400"
                      aria-label="GitHub Repository"
                    >
                      <FontAwesomeIcon icon={faGithub} className="text-2xl" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        {showLoadMore && (
          <div className="text-center mt-12">
            <button 
              onClick={loadMoreProjects}
              className="bg-transparent border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white font-medium py-2 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
            >
              Load More Projects
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Projects;