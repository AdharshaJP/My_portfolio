import { useEffect, useRef } from 'react';
import { NAME, ROLES } from '../data';

const EASE = 'transform .7s cubic-bezier(.22,1,.36,1)';

export default function Hero({ ref, entered }) {
  const rolesRef = useRef(null);

  // Rotating roles: the first role is repeated at the end so the loop is seamless.
  useEffect(() => {
    let ri = 0, reset;
    const id = setInterval(() => {
      ri++;
      const r = rolesRef.current;
      r.style.transition = EASE;
      r.style.transform = `translateY(-${ri * 1.3}em)`;
      if (ri === ROLES.length) {
        reset = setTimeout(() => { r.style.transition = 'none'; r.style.transform = 'none'; ri = 0; }, 750);
      }
    }, 2300);
    return () => { clearInterval(id); clearTimeout(reset); };
  }, []);

  return (
    <div className={`ov${entered ? ' go' : ''}`} id="o0" ref={ref}>
      <h1 className="big" aria-label="Adharsha">
        {[...NAME].map((c, i) => (
          <span key={i}><i style={{ transitionDelay: `${0.5 + i * 0.07}s` }}>{c}</i></span>
        ))}
      </h1>
      <div className="role">
        <div ref={rolesRef}>
          {[...ROLES, ROLES[0]].map((r, i) => <em key={i}>{r}</em>)}
        </div>
      </div>
      <div className="hint">SCROLL TO FLY</div>
    </div>
  );
}
