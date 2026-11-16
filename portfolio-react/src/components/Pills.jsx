export default function Pills({ items }) {
  return items.map((t) => <span key={t} className="pill">{t}</span>);
}
