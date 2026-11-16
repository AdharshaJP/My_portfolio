import { EDUCATION, parseGrade } from '../data';
import Pills from './Pills';

const pad = (n) => String(n).padStart(2, '0');

export default function Education({ ref, cardRefs }) {
  return (
    <div className="ov" id="oe" ref={ref}>
      <h2 className="edh">Academic <em>background.</em></h2>
      {EDUCATION.map((e, i) => {
        const { value, decimals, rest } = parseGrade(e.grade);
        return (
          <div className="ed" key={e.institution} style={{ '--c': e.color }} ref={(el) => { cardRefs.current[i] = el; }}>
            <div className="top">
              <span>EDU {pad(i + 1)} / {pad(EDUCATION.length)}</span>
              <span>{e.duration}</span>
            </div>
            <h3>{e.institution}</h3>
            <p className="deg">{e.degree}</p>
            <div className="gr">
              <b>{value.toFixed(decimals)}</b>
              {rest && <span>{rest}</span>}
              <small>{e.gradeLabel.toUpperCase()}</small>
            </div>
            {e.coursework.length > 0 && (
              <>
                <p className="cw">CORE COURSEWORK · orbiting the dial</p>
                <Pills items={e.coursework} />
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
