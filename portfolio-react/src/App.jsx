import { useEffect, useRef, useState } from 'react';
import { startWorld } from './world';
import { boom } from './confetti';
import Preloader from './components/Preloader';
import Nav from './components/Nav';
import ChapterLabel from './components/ChapterLabel';
import Hero from './components/Hero';
import About from './components/About';
import Education from './components/Education';
import Skills from './components/Skills';
import Experience from './components/Experience';
import { SCROLL_VH } from './timeline';
import Projects from './components/Projects';
import Achievements from './components/Achievements';
import Contact from './components/Contact';

export default function App() {
  const [entered, setEntered] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [glError, setGlError] = useState(false);

  const canvasRef = useRef(null);
  const progressRef = useRef(null);
  const overlayRefs = useRef([]);
  const experienceRefs = useRef([]);
  const projectRefs = useRef([]);
  const eduRef = useRef(null);
  const eduCardRefs = useRef([]);
  const skillsRef = useRef(null);
  const skillItemRefs = useRef([]);
  const achievementsRef = useRef(null);

  useEffect(() => {
    document.body.classList.toggle('go', entered);
  }, [entered]);

  // The 3D world updates overlays directly through refs every frame,
  // so React only re-renders when the chapter changes.
  useEffect(() => {
    try {
      return startWorld(
        canvasRef.current,
        {
          overlays: overlayRefs.current,
          experience: experienceRefs.current,
          projects: projectRefs.current,
          progress: progressRef.current,
          edu: eduRef.current,
          eduCards: eduCardRefs.current,
          skills: skillsRef.current,
          skillItems: skillItemRefs.current,
          achievements: achievementsRef.current,
        },
        setChapter
      );
    } catch (e) {
      console.error(e);
      setGlError(true);
    }
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key.toLowerCase() === 'k') boom(innerWidth / 2, innerHeight / 2); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const overlay = (i) => (el) => { overlayRefs.current[i] = el; };

  return (
    <>
      <canvas id="gl" ref={canvasRef} />
      <div className="vig" />
      <div className="grain" />
      <Preloader onDone={() => setEntered(true)} />
      <div id="err" style={{ display: glError ? 'grid' : 'none' }}>
        The 3D view couldn’t start. Check that WebGL is enabled in your browser.
      </div>
      <Nav active={chapter} />
      <div id="prog"><i ref={progressRef} /></div>
      <ChapterLabel chapter={chapter} />

      <Hero ref={overlay(0)} entered={entered} />
      <About ref={overlay(1)} />
      <Education ref={eduRef} cardRefs={eduCardRefs} />
      <Skills ref={skillsRef} itemRefs={skillItemRefs} />
      <Experience ref={overlay(2)} itemRefs={experienceRefs} />
      <Projects ref={overlay(3)} itemRefs={projectRefs} />
      <Achievements ref={achievementsRef} />
      <Contact ref={overlay(4)} />
      <div id="sp" style={{ height: `${SCROLL_VH}vh` }} />
    </>
  );
}
