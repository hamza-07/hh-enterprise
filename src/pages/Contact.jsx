import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Seo from "../lib/Seo";
import { BUSINESS, PRODUCTS } from "../data/content";
import { waLink } from "../lib/site";
import { PageHead } from "../components/ui";
import { WhatsAppIcon } from "../components/Icons";
import { routeMeta } from "../data/routes";

const META = routeMeta("/contact/");

// Free key from web3forms.com for the business email. It is meant to be public (it can only
// send mail to the address it was created for). Without it the form falls back to mailto.
const FORM_KEY = import.meta.env.VITE_WEB3FORMS_KEY || "";

async function sendEmail(v, text) {
  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: FORM_KEY,
      subject: `Quote request: ${v.product} from ${v.name}`,
      from_name: "HH Enterprise website",
      name: v.name,
      phone: v.phone,
      company: v.company,
      city: v.city,
      product: v.product,
      size: v.size,
      quantity: v.qty,
      notes: v.notes,
      message: text,
      botcheck: "",
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.message || "send failed");
}

const EMPTY = { name: "", phone: "", company: "", city: "", product: "Not sure yet", size: "", qty: "", notes: "" };

function buildMessage(v) {
  return [
    "Hello HH Enterprise, I would like a quote.",
    "",
    `Name: ${v.name}`,
    v.company ? `Company: ${v.company}` : null,
    `Phone: ${v.phone}`,
    `City: ${v.city}`,
    `Product: ${v.product}`,
    v.size ? `Size (L x W x H): ${v.size}` : null,
    v.qty ? `Quantity: ${v.qty}` : null,
    v.notes ? `Notes: ${v.notes}` : null,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

export default function Contact() {
  const [params] = useSearchParams();
  const wanted = params.get("product");
  // The carton builder links here with the size already filled in.
  const [v, setV] = useState(() => ({
    ...EMPTY,
    product: PRODUCTS.some((p) => p.name === wanted) ? wanted : EMPTY.product,
    size: (params.get("size") || "").slice(0, 80),
    qty: (params.get("qty") || "").slice(0, 20),
    notes: (params.get("notes") || "").slice(0, 200),
  }));
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));

  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed

  const submit = async (e) => {
    e.preventDefault();
    const text = buildMessage(v);
    const kind = e.nativeEvent.submitter?.getAttribute("data-send");
    if (kind === "email") {
      window.location.href = `mailto:${BUSINESS.email}?subject=${encodeURIComponent("Quote request")}&body=${encodeURIComponent(text)}`;
      return;
    }
    // Open WhatsApp first, inside the click, so the browser does not block the new tab.
    window.open(waLink(text), "_blank", "noopener");
    if (kind !== "both") return;
    setStatus("sending");
    try {
      await sendEmail(v, text);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <>
      <Seo
        title={META.title}
        description={META.description}
        path="/contact/"
      />
      <PageHead
        trail={[["Contact", null]]}
        title={META.h1}
        lead={FORM_KEY ? "Fill in what you know. Your request goes to our email and opens on WhatsApp, so we can reply on whichever you check first." : META.lead}
      />
      <section className="sec">
        <div className="wrap two-col">
          <form className="box form" id="quote" onSubmit={submit}>
            <div className="grid-2">
              <div className="field"><label htmlFor="name">Your name</label><input id="name" required autoComplete="name" value={v.name} onChange={set("name")} /></div>
              <div className="field"><label htmlFor="phone">Phone or WhatsApp</label><input id="phone" type="tel" required autoComplete="tel" placeholder="+92 3XX XXXXXXX" value={v.phone} onChange={set("phone")} /></div>
            </div>
            <div className="grid-2">
              <div className="field"><label htmlFor="company">Company</label><input id="company" autoComplete="organization" value={v.company} onChange={set("company")} /></div>
              <div className="field"><label htmlFor="city">City</label><input id="city" required placeholder="Karachi, Lahore, Faisalabad…" value={v.city} onChange={set("city")} /></div>
            </div>
            <div className="field">
              <label htmlFor="product">What do you need?</label>
              <select id="product" value={v.product} onChange={set("product")}>
                <option>Not sure yet</option>
                {PRODUCTS.map((p) => <option key={p.slug} value={p.name}>{p.name}</option>)}
              </select>
            </div>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="size">Size</label>
                <input id="size" placeholder="e.g. 600 × 400 × 400 mm" value={v.size} onChange={set("size")} />
                <span className="hint">Inside length × width × height. For cones: length and diameters.</span>
              </div>
              <div className="field"><label htmlFor="qty">Quantity</label><input id="qty" placeholder="e.g. 5,000 pieces" value={v.qty} onChange={set("qty")} /></div>
            </div>
            <div className="field"><label htmlFor="notes">Anything else?</label><textarea id="notes" placeholder="Weight of the product, printing, delivery date…" value={v.notes} onChange={set("notes")} /></div>
            <div style={{ position: "absolute", left: "-9999px" }} aria-hidden="true">
              <label>Leave this empty<input tabIndex={-1} autoComplete="off" name="botcheck" /></label>
            </div>
            <div className="btn-row">
              {FORM_KEY ? (
                <>
                  <button className="btn btn--wa" type="submit" data-send="both" disabled={status === "sending"}>
                    <WhatsAppIcon />{status === "sending" ? "Sending…" : "Send request"}
                  </button>
                  <button className="btn btn--ghost" type="submit" data-send="wa">WhatsApp only</button>
                </>
              ) : (
                <>
                  <button className="btn btn--wa" type="submit" data-send="wa"><WhatsAppIcon />Send on WhatsApp</button>
                  <button className="btn btn--ghost" type="submit" data-send="email">Send by email</button>
                </>
              )}
            </div>
            <p className={`form-status form-status--${status}`} role="status" aria-live="polite">
              {status === "sent" && "Sent to our email. WhatsApp has opened too: press Send there so we can reply on it."}
              {status === "failed" && `The email did not go through. Your message is ready on WhatsApp, or write to ${BUSINESS.email} or call ${BUSINESS.phone_display}.`}
            </p>
          </form>
          <aside>
            <div className="box">
              <h3>Talk to us</h3>
              <ul className="ticks" style={{ gap: 14 }}>
                <li><strong>Phone</strong><br /><a href={`tel:${BUSINESS.phone_tel}`}>{BUSINESS.phone_display}</a></li>
                <li><strong>WhatsApp</strong><br /><a href={waLink()} target="_blank" rel="noopener">{BUSINESS.phone_display}</a></li>
                <li><strong>Email</strong><br /><a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></li>
                <li><strong>Address</strong><br /><a href={BUSINESS.maps} target="_blank" rel="noopener">{BUSINESS.address}</a></li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
