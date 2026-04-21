import { atom, useAtom } from "jotai";
import { useEffect, useState } from "react";
import { scenes } from "./Experience";

export const slideAtom = atom(0);

const HeroContent = ({ scene }) => (
  <div className="flex flex-col items-center gap-2 sm:gap-4 px-4">
    <h1 className="text-3xl sm:text-5xl md:text-7xl font-extrabold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
      {scene.name}
    </h1>
    <p className="text-base sm:text-xl md:text-2xl text-gray-600 font-semibold">
      {scene.subtitle}
    </p>
    <p className="text-sm sm:text-base text-gray-500 max-w-md">
      {scene.description}
    </p>
    <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mt-2 sm:mt-4">
      <a
        href="https://www.linkedin.com/in/ismailkhalil1/"
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto px-4 sm:px-6 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors text-xs sm:text-sm font-semibold flex items-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
        </svg>
        LinkedIn
      </a>
      <a
        href="/Ismail Khalil CV.pdf"
        download
        className="pointer-events-auto px-4 sm:px-6 py-2 sm:py-3 bg-gray-800 text-white rounded-full hover:bg-gray-900 transition-colors text-xs sm:text-sm font-semibold flex items-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
        Download CV
      </a>
    </div>
  </div>
);

const ExperienceContent = () => (
  <div className="absolute left-0 right-0 bottom-0 md:right-auto md:top-0 md:bottom-0 md:w-[55%] flex flex-col md:flex-row pointer-events-auto overflow-y-auto max-h-[60vh] md:max-h-none">
    {/* Timeline line — hidden on mobile */}
    <div className="relative hidden md:flex flex-col items-center ml-10 md:ml-16 mr-6">
      <div className="w-0.5 h-full bg-indigo-300/60 absolute top-0" />
      <div className="relative z-10 w-4 h-4 rounded-full bg-indigo-500 border-2 border-white shadow-md mt-[28%]" />
      <div className="flex-1" />
      <div className="relative z-10 w-4 h-4 rounded-full bg-indigo-400 border-2 border-white shadow-md mb-[28%]" />
    </div>

    {/* Cards */}
    <div className="flex flex-col gap-4 md:gap-8 flex-1 px-4 md:px-0 md:pr-8 py-4 md:py-0 justify-center">
      <div className="bg-white/85 backdrop-blur-[4.5px] rounded-2xl p-5 sm:p-6 md:p-10 shadow-lg border border-gray-100/80 text-left">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1 sm:gap-4 mb-3 md:mb-4">
          <div>
            <p className="font-bold text-gray-800 text-base sm:text-lg md:text-xl">Amazon Web Services</p>
            <p className="text-indigo-600 text-sm md:text-base font-semibold mt-0.5 md:mt-1">Software Systems Engineer · S3</p>
          </div>
          <span className="text-xs sm:text-sm text-gray-400 whitespace-nowrap mt-0.5 sm:mt-1">Aug 2025 – Present</span>
        </div>
        <p className="text-sm md:text-base text-gray-500 leading-relaxed mb-3 md:mb-5">
          Building services for worldwide infrastructure host patching within the S3 Org, ensuring fleet reliability at global scale.
        </p>
        <div className="flex flex-wrap gap-1.5 md:gap-2">
          {["Java", "Typescript", "AWS", "Distributed Systems", "Linux"].map((tag) => (
            <span key={tag} className="text-xs md:text-sm bg-indigo-50 text-indigo-600 px-2 md:px-3 py-0.5 md:py-1 rounded-full font-medium">
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="bg-white/85 backdrop-blur-[4.5px] rounded-2xl p-5 sm:p-6 md:p-10 shadow-lg border border-gray-100/80 text-left">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1 sm:gap-4 mb-3 md:mb-4">
          <div>
            <p className="font-bold text-gray-800 text-base sm:text-lg md:text-xl">Holland & Barrett</p>
            <p className="text-indigo-600 text-sm md:text-base font-semibold mt-0.5 md:mt-1">Software Engineer</p>
          </div>
          <span className="text-xs sm:text-sm text-gray-400 whitespace-nowrap mt-0.5 sm:mt-1">Sep 2022 – Aug 2025</span>
        </div>
        <p className="text-sm md:text-base text-gray-500 leading-relaxed mb-3 md:mb-5">
          Built and maintained a 3D store visualisation platform used by thousands of colleagues to plan store layouts worldwide.
        </p>
        <div className="flex flex-wrap gap-1.5 md:gap-2">
          {["React", "Three.js", "TypeScript", "WebGL", "3D Visualisation"].map((tag) => (
            <span key={tag} className="text-xs md:text-sm bg-indigo-50 text-indigo-600 px-2 md:px-3 py-0.5 md:py-1 rounded-full font-medium">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const ContactContent = () => (
  <div className="flex flex-col items-center gap-3 sm:gap-5 px-4">
    <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
      Get In Touch
    </h2>
    <p className="text-sm sm:text-base text-gray-500 max-w-md">
      Always open to new opportunities and interesting conversations.
    </p>
    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mt-1 sm:mt-2">
      <a
        href="mailto:[email]"
        className="pointer-events-auto px-4 sm:px-6 py-2 sm:py-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors text-xs sm:text-sm font-semibold flex items-center justify-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
        </svg>
        Email Me
      </a>
      <a
        href="https://www.linkedin.com/in/ismailkhalil1/"
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto px-4 sm:px-6 py-2 sm:py-3 border-2 border-indigo-600 text-indigo-600 rounded-full hover:bg-indigo-50 transition-colors text-xs sm:text-sm font-semibold flex items-center justify-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
        </svg>
        LinkedIn
      </a>
      <a
        href="/Ismail Khalil CV.pdf"
        download
        className="pointer-events-auto px-4 sm:px-6 py-2 sm:py-3 bg-gray-800 text-white rounded-full hover:bg-gray-900 transition-colors text-xs sm:text-sm font-semibold flex items-center justify-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
        Download CV
      </a>
    </div>
  </div>
);

const SlideContent = ({ scene }) => {
  if (scene.section === "hero") return <HeroContent scene={scene} />;
  if (scene.section === "contact") return <ContactContent />;
  return null;
};

const NAV_LABELS = ["Home", "Experience", "Contact"];

export const Overlay = () => {
  const [slide, setSlide] = useAtom(slideAtom);
  const [displaySlide, setDisplaySlide] = useState(slide);
  const [visible, setVisible] = useState(false);
  const [showHint, setShowHint] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setVisible(true);
    }, 1000);

    // Auto-hide hint after 8 seconds
    const hintTimer = setTimeout(() => setShowHint(false), 10000);

    // Hide on first interaction
    const dismiss = () => setShowHint(false);
    window.addEventListener("pointerdown", dismiss, { once: true });

    return () => {
      clearTimeout(hintTimer);
      window.removeEventListener("pointerdown", dismiss);
    };
  }, []);

  useEffect(() => {
    setVisible(false);
    setTimeout(() => {
      setDisplaySlide(slide);
      setVisible(true);
    }, 2600);
  }, [slide]);

  return (
    <div
      className={`fixed z-10 top-0 left-0 bottom-0 right-0 flex flex-col justify-between pointer-events-none text-black ${
        visible ? "" : "opacity-0"
      } transition-opacity duration-1000`}
    >
      {/* Top nav */}
      <nav className="flex items-center justify-between px-4 sm:px-8 pt-4 sm:pt-6">
        <p className="text-lg font-extrabold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
          IK
        </p>
        <div className="flex gap-4 sm:gap-6">
          {NAV_LABELS.map((label, i) => (
            <button
              key={label}
              onClick={() => setSlide(i)}
              className={`pointer-events-auto text-xs sm:text-sm font-semibold transition-colors ${
                slide === i
                  ? "text-indigo-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* Arrow navigation */}
      <div className="absolute z-20 top-0 bottom-0 left-0 right-0 flex items-center justify-between p-2 sm:p-4 pointer-events-none">
        <svg
          onClick={() =>
            setSlide((prev) => (prev > 0 ? prev - 1 : scenes.length - 1))
          }
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-7 h-7 sm:w-10 sm:h-10 pointer-events-auto hover:opacity-60 transition-opacity cursor-pointer"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.75 15.75L3 12m0 0l3.75-3.75M3 12h18"
          />
        </svg>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-7 h-7 sm:w-10 sm:h-10 pointer-events-auto hover:opacity-60 transition-opacity cursor-pointer"
          onClick={() =>
            setSlide((prev) => (prev < scenes.length - 1 ? prev + 1 : 0))
          }
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"
          />
        </svg>
      </div>

      {/* Experience cards — positioned around the character */}
      {scenes[displaySlide]?.section === "experience" && <ExperienceContent />}

      {/* Bottom content area */}
      <div className="bg-gradient-to-t from-white/90 pt-10 sm:pt-20 pb-6 sm:pb-10 p-4 flex items-center flex-col text-center">
        <SlideContent scene={scenes[displaySlide]} />
      </div>

      {/* Interaction hint */}
      <div className={`absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-opacity duration-1000 ${showHint ? "opacity-100" : "opacity-0"}`}>
        <p className="text-xs sm:text-sm text-gray-400 font-medium bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full animate-pulse">
          Psst... try poking me 👆 or drag to spin around
        </p>
      </div>

      {/* Slide dots */}
      <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
        {scenes.map((_, i) => (
          <button
            key={i}
            onClick={() => setSlide(i)}
            className={`pointer-events-auto w-2 h-2 rounded-full transition-all ${
              slide === i ? "bg-indigo-600 w-6" : "bg-gray-300"
            }`}
          />
        ))}
      </div>
    </div>
  );
};
