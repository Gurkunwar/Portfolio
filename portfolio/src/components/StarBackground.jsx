import React, { useEffect } from 'react';
import '../assets/styles/StarBackground.css'

const StarsBackground = () => {
  useEffect(() => {
    const container = document.querySelector('.stars-bg');
    const starCount = 100; // Adjust number of stars
    
    // Create stars
    for (let i = 0; i < starCount; i++) {
      const star = document.createElement('div');
      star.className = 'star';
      
      // Random properties
      const size = Math.random() * 2;
      const posX = Math.random() * 100;
      const posY = Math.random() * 100;
      const duration = 5 + Math.random() * 10 + 's';
      const delay = Math.random() * 5 + 's';
      
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${posX}%`;
      star.style.top = `${posY}%`;
      star.style.setProperty('--duration', duration);
      star.style.animationDelay = delay;
      
      container.appendChild(star);
    }
    
    return () => {
      // Cleanup
      container.innerHTML = '';
    };
  }, []);

  return <div className="stars-bg"></div>;
};

export default StarsBackground;