import { SKILLS } from '../data';
import Pills from './Pills';

const pad = (n) => String(n).padStart(2, '0');

// A tracklist of categories; the 3D scene marks the active one with `.on`,
// which expands it to show its skills.
export default function Skills({ ref, itemRefs }) {
  const total = SKILLS.reduce((n, c) => n + c.skills.length, 0);
  return (
    <div className="ov" id="os" ref={ref}>
      <div className="sk">
        <p className="k">SKILLS · {SKILLS.length} ORBITS · {total} TOOLS</p>
        <h2>The tool<em>kit.</em></h2>
        <ol>
          {SKILLS.map((c, i) => (
            <li key={c.title} style={{ '--c': c.color }} ref={(el) => { itemRefs.current[i] = el; }}>
              <div className="h">
                <small>{pad(i + 1)}</small>
                <span>{c.title}</span>
                <i>{c.skills.length}</i>
              </div>
              <div className="b"><div><div className="p"><Pills items={c.skills} /></div></div></div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
