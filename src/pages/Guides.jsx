import Seo from "../lib/Seo";
import { CtaBand, PageHead } from "../components/ui";
import GuideList from "../components/GuideList";
import { routeMeta } from "../data/routes";

const META = routeMeta("/guides/");

export default function Guides() {
  return (
    <>
      <Seo
        title={META.title}
        description={META.description}
        path="/guides/"
      />
      <PageHead trail={[["Guides", null]]} title={META.h1} lead={META.lead} />
      <section className="sec"><div className="wrap"><GuideList withTool /></div></section>
      <CtaBand title="Still have a question?">Ask us on WhatsApp. We will answer in plain words.</CtaBand>
    </>
  );
}
