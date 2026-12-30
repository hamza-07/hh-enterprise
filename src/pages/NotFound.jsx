import { Link } from "react-router-dom";
import Seo from "../lib/Seo";
import { WhatsAppIcon } from "../components/Icons";
import { waLink } from "../lib/site";

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found | HH Enterprise" description="This page could not be found." path="/404" />
      <section className="wrap" style={{ paddingBlock: 96 }}>
        <h1>We could not find that page.</h1>
        <p className="lead muted" style={{ margin: "18px 0 28px" }}>It may have moved. Go back to the home page, or ask us directly.</p>
        <div className="btn-row">
          <Link className="btn btn--primary" to="/">Go to the home page</Link>
          <a className="btn btn--wa" href={waLink()} target="_blank" rel="noopener"><WhatsAppIcon />Chat on WhatsApp</a>
        </div>
      </section>
    </>
  );
}
