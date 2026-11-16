import { useEffect, useState } from 'react';

export default function Preloader({ onDone }) {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let n = 0, timeout;
    const id = setInterval(() => {
      n = Math.min(100, n + Math.ceil(Math.random() * 9));
      setCount(n);
      if (n === 100) {
        clearInterval(id);
        timeout = setTimeout(() => { setDone(true); onDone(); }, 250);
      }
    }, 40);
    return () => { clearInterval(id); clearTimeout(timeout); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div id="pre" className={done ? 'go' : ''}>
      <div>{count}</div>
      <p>entering the world…</p>
    </div>
  );
}
