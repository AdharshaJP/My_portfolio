import { useEffect, useRef } from 'react';
import { NAV } from '../data';

const jump = (at) => (e) => {
  e.preventDefault();
  scrollTo({ top: at * (document.body.scrollHeight - innerHeight), behavior: 'smooth' });
};

export default function Nav({ active }) {
  const navRef = useRef(null);

  // on narrow screens the nav scrolls sideways; keep the active link in view
  useEffect(() => {
    const nav = navRef.current, a = nav?.children[active];
    if (a && nav.scrollWidth > nav.clientWidth) {
      nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
    }
  }, [active]);

  return (
    <nav ref={navRef}>
      {NAV.map((item, i) => (
        <a key={item.label} href="#" className={i === active ? 'on' : undefined} onClick={jump(item.at)}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}
