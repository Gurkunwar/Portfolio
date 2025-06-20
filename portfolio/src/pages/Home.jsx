import React from "react";
import Hero from "../components/Hero";
import About from "../components/About";
import Skills from "../components/Skills";
import Projects from "../components/Projects";
import Contact from "../components/Contact";
import StarsBackground from "../components/StarBackground";

const Home = () => {
  return (
    <>
      <StarsBackground/>
      <Hero />
      <About />
      <Skills/>
      <Projects/>
      <Contact/>
    </>
  );
};

export default Home;
