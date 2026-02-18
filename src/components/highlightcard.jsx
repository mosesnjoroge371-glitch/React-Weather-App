export default function HighlightCard({ title, value, unit, extra }) {
  return (
    <div className="card">
      <div className="card-title">{title}</div>
      <div className="card-value">
        {value}
        {unit && <small> {unit}</small>}
      </div>
      {extra && <small>{extra}</small>}
    </div>
  );
}