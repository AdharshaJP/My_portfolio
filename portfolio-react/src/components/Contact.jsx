import { useEffect, useState } from 'react';
import { EMAIL } from '../data';
import { boom } from '../confetti';

const istTime = () => new Date().toLocaleTimeString('en-IN', {
  timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit',
});

export default function Contact({ ref }) {
  const [time, setTime] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setTime(istTime()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(id);
  }, [copied]);

  const onMail = (e) => {
    try { navigator.clipboard.writeText(EMAIL); } catch { /* clipboard unavailable */ }
    setCopied(true);
    boom(e.clientX, e.clientY);
  };

  return (
    <div className="ov" id="o4" ref={ref}>
      <h2>Let’s build<br /><em>something</em> real.</h2>
      <button id="mail" onClick={onMail}>{copied ? 'Copied ✓' : EMAIL}</button>
    </div>
  );
}
