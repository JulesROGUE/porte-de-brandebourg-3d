// Monte la scène 3D (canvas plein écran) et la petite surcouche HTML.
import { useEffect, useRef, useState } from 'react';
import { createExperience } from './scene/experience.js';
import Overlay from './ui/Overlay.jsx';
import { DEFAULT_VIEW } from './viewpoints.js';

export default function App() {
  const hostRef = useRef(null);
  const expRef = useRef(null);
  const [state, setState] = useState({ night: false, view: DEFAULT_VIEW, touring: false });

  useEffect(() => {
    const exp = createExperience(hostRef.current, { onState: (s) => setState(s) });
    expRef.current = exp;
    return () => {
      exp.dispose();
      expRef.current = null;
    };
  }, []);

  return (
    <div className="scene-root">
      <div ref={hostRef} className="scene-host" />
      <Overlay
        state={state}
        onView={(id) => expRef.current?.goTo(id)}
        onNight={() => expRef.current?.toggleNight()}
        onTour={() => expRef.current?.toggleTour()}
      />
    </div>
  );
}
