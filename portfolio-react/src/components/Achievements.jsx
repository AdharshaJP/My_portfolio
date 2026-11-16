import { CERTIFICATIONS, ACHIEVEMENTS } from '../data';

export default function Achievements({ ref }) {
  return (
    <div className="ov" id="oc" ref={ref}>
      <div className="ach">
        <h2>Certifications <em>&amp; achievements.</em></h2>
        {CERTIFICATIONS.map((c) => (
          <div className="ac cert" key={c.title}>
            <small>CERTIFICATION · {c.issuer} · {c.date}</small>
            <h3>{c.title}</h3>
            {c.credentialUrl && (
              <a className="btn" href={c.credentialUrl} target="_blank" rel="noopener noreferrer">Verify credential ↗</a>
            )}
          </div>
        ))}
        {ACHIEVEMENTS.map((a) => (
          <div className="ac" key={a.title}>
            <small>ACHIEVEMENT</small>
            <h3>{a.title}</h3>
            <p>{a.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
