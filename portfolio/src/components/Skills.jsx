import React, { useEffect, useRef } from 'react';

const SkillProgress = ({ percentage }) => {
  const progressRef = useRef(null);

  useEffect(() => {
    if (progressRef.current) {
      progressRef.current.style.width = `${percentage}%`;
    }
  }, [percentage]);

  return (
    <div className="w-full bg-gray-700 rounded-full h-2.5">
      <div
        ref={progressRef}
        className="h-2.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-1000 ease-out"
        style={{ width: '0%' }}
      ></div>
    </div>
  );
};

const Skills = () => {
  const frontendSkills = [
    { name: 'React', level: 90 },
    { name: 'JavaScript', level: 95 },
    { name: 'HTML/CSS', level: 90 },
    { name: 'Tailwind CSS', level: 85 },
  ];

  const backendSkills = [
    { name: 'Node.js', level: 80 },
    { name: 'SpringBoot', level: 85 },
    { name: 'Django', level: 65 },
    { name: 'MySQL', level: 70 }
  ];

  return (
    <section id="skills" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12 text-white">
          My <span className="text-blue-500">Skills</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <h3 className="text-xl font-semibold mb-6 text-blue-400">Frontend Development</h3>
            {frontendSkills.map((skill, index) => (
              <div key={index} className="mb-4">
                <div className="flex justify-between mb-1">
                  <span className="text-gray-300">{skill.name}</span>
                  <span className="text-gray-400">{skill.level}%</span>
                </div>
                <SkillProgress percentage={skill.level} />
              </div>
            ))}
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-6 text-blue-400">Backend Development</h3>
            {backendSkills.map((skill, index) => (
              <div key={index} className="mb-4">
                <div className="flex justify-between mb-1">
                  <span className="text-gray-300">{skill.name}</span>
                  <span className="text-gray-400">{skill.level}%</span>
                </div>
                <SkillProgress percentage={skill.level} />
              </div>
            ))}
          </div>
        </div>
        <div className='mt-16'>
            <h3 className='text-xl font-semibold mb-6 text-blue-400'>Other Skills</h3>
            <div className='flex flex-wrap gap-3'>
                <span className='bg-slate-800 text-gray-300 px-4 py-2 rounded-lg'>Git</span>
                <span className='bg-slate-800 text-gray-300 px-4 py-2 rounded-lg'>Java</span>
                <span className='bg-slate-800 text-gray-300 px-4 py-2 rounded-lg'>C++</span>
                <span className='bg-slate-800 text-gray-300 px-4 py-2 rounded-lg'>Python</span>
                <span className='bg-slate-800 text-gray-300 px-4 py-2 rounded-lg'>MongoDB</span>
                <span className='bg-slate-800 text-gray-300 px-4 py-2 rounded-lg'>Express.js</span>
                <span className='bg-slate-800 text-gray-300 px-4 py-2 rounded-lg'>RESTful APIs</span>
                <span className='bg-slate-800 text-gray-300 px-4 py-2 rounded-lg'>Redux</span>
            </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;