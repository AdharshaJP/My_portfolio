import { PROJECTS } from '../data';
import Pills from './Pills';

const pad = (n) => String(n).padStart(2, '0');

// One card per project; the 3D scene marks the one in focus with `.on`.
export default function Projects({ ref, itemRefs }) {
  return (
    <div className="ov" id="o3" ref={ref}>
      {PROJECTS.map((p, i) => (
        <div className="pi" key={p.title} style={{ '--c': p.color }} ref={(el) => { itemRefs.current[i] = el; }}>
          <div className="pk">
            <span>{pad(i + 1)} / {pad(PROJECTS.length)}</span>
            <span className="cat">{p.category}</span>
            {p.featured && <span className="feat">★ Featured</span>}
          </div>
          <h3 className={p.name.length > 18 ? 'long' : undefined}>{p.name}</h3>
          {p.subtitle && <p className="sub">{p.subtitle}</p>}
          <p>{p.description}</p>
          <Pills items={p.tech} />
          {(p.github || p.live) && (
            <div className="links">
              {p.github && <a className="btn" href={p.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
              {p.live && <a className="btn ghost" href={p.live} target="_blank" rel="noopener noreferrer">Live demo ↗</a>}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
