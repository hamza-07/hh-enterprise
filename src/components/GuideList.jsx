import { Link } from "react-router-dom";
import { GUIDES } from "../data/content";

export default function GuideList({ limit, withTool }) {
  const items = limit ? GUIDES.slice(0, limit) : GUIDES;
  return (
    <ul className="glist">
      {items.map((g) => (
        <li key={g.slug}>
          <Link to={`/guides/${g.slug}/`}>
            <h3>{g.title}</h3>
            <span className="meta">{g.read}</span>
            <p>{g.summary}</p>
          </Link>
        </li>
      ))}
      {withTool && (
        <li>
          <Link to="/tools/carton-builder/">
            <h3>3D carton builder</h3>
            <span className="meta">Tool</span>
            <p>Enter a carton size and see it in 3D, closed, open or as the flat sheet. Get the volume and a rough board area.</p>
          </Link>
        </li>
      )}
      {withTool && (
        <li>
          <Link to="/tools/carton-cbm/">
            <h3>Carton volume calculator</h3>
            <span className="meta">Tool</span>
            <p>Enter a carton size and quantity to get the volume in cubic metres.</p>
          </Link>
        </li>
      )}
    </ul>
  );
}
