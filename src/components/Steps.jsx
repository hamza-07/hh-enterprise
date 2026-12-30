import { STEPS } from "../data/content";

export default function Steps() {
  return (
    <ol className="steps">
      {STEPS.map((s) => (
        <li key={s.title}>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
