export function boom(x, y) {
  for (let i = 0; i < 50; i++) {
    const c = document.createElement('i');
    c.className = 'conf';
    c.style.cssText = `left:${x}px;top:${y}px;background:hsl(${Math.random() * 70 + 20},95%,${55 + Math.random() * 25}%)`;
    document.body.appendChild(c);
    const dx = (Math.random() - 0.5) * 600, dy = -Math.random() * 400 - 80;
    c.animate(
      [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy + 500}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }],
      { duration: 1500, easing: 'cubic-bezier(.22,1,.36,1)' }
    ).onfinish = () => c.remove();
  }
}
