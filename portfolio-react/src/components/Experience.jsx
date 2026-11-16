import { EXPERIENCE } from '../data';
import Pills from './Pills';

// Each entry needs tag + title; company/duration, text, highlights and tags are optional.
export default function Experience({ ref, itemRefs }) {
  return (
    <div className="ov" id="o2" ref={ref}>
      {EXPERIENCE.map((x, i) => (
        <div className="xc" key={x.title} ref={(el) => { itemRefs.current[i] = el; }}>
          <em>{x.tag}</em>
          <h3>{x.title}</h3>
          {x.company && (
            <div className="org"><b>{x.company}</b>{x.duration && <span>{x.duration}</span>}</div>
          )}
          {x.text && <p>{x.text}</p>}
          {x.highlights && (
            <ul className="hl">{x.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
          )}
          {x.tags && <Pills items={x.tags} />}
        </div>
      ))}
    </div>
  );
}
