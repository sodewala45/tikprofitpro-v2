import type { PageCopy as Copy } from "@/seo/pageCopy";

/** Server-rendered written content + FAQ for a page. Inherits the page's text color, so it works on
 *  the dark marketing pages and on theme pages. Answers stay in the HTML (<details>) for crawlers. */
export default function PageCopy({ copy, faqTitle = "Frequently asked questions" }: { copy: Copy; faqTitle?: string }) {
  return (
    <div className="max-w-3xl mx-auto mt-16 space-y-10 text-left">
      {copy.sections.map((s) => (
        <section key={s.h} className="space-y-3">
          <h2 className="text-xl md:text-2xl font-bold">{s.h}</h2>
          {s.p.map((t) => (
            <p key={t.slice(0, 40)} className="text-[15px] leading-relaxed opacity-80">{t}</p>
          ))}
          {s.list && (
            <ul className="list-disc pl-5 space-y-2 text-[15px] leading-relaxed opacity-80">
              {s.list.map((li) => <li key={li.slice(0, 40)}>{li}</li>)}
            </ul>
          )}
        </section>
      ))}
      {copy.faqs.length > 0 && (
        <section>
          <h2 className="text-xl md:text-2xl font-bold mb-3">{faqTitle}</h2>
          <div className="divide-y divide-current/10 border-y border-current/10">
            {copy.faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden className="opacity-60 transition-transform group-open:rotate-45 text-xl leading-none">+</span>
                </summary>
                <p className="pt-3 text-[15px] leading-relaxed opacity-80">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
