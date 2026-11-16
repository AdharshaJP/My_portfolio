import { ABOUT } from '../data';

export default function About({ ref }) {
  return (
    <div className="ov" id="o1" ref={ref}>
      <div className="ab">
        <h2>A little about me.</h2>
        <p>{ABOUT.text}</p>
      </div>
    </div>
  );
}
