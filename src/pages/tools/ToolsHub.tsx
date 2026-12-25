import { Link } from "react-router-dom";
import ToolLayout from "@/components/tools/ToolLayout";
import { Bluf, HubLinks, ProductsCta, TOOL_LINKS } from "@/components/tools/parts";
import { href } from "@/seo/site";

export default function ToolsHub() {
  return (
    <ToolLayout crumbs={[{ name: "Home", path: "/" }, { name: "Free tools", path: "/tools" }]}>
      <h1 className="mt-4 text-[36px] md:text-[48px] font-semibold leading-[1.05] tracking-[-0.04em]">Free TikTok Shop Tools: Calculators for Sellers and Creators</h1>
      <Bluf>Four free TikTok Shop tools for sellers and creators: calculators for profit after fees, affiliate earnings, creator pay and engagement rate. All of them are free and need no sign-up. Each one shows its formula, its sources and the benchmarks behind its defaults.</Bluf>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {TOOL_LINKS.map((t) => (
          <li key={t.path} className="mk-card p-5">
            <h2 className="text-[18px] font-semibold"><Link to={href(t.path)} className="hover:underline">{t.label}</Link></h2>
            <p className="mt-1 text-[14px] mk-muted">{t.blurb}</p>
          </li>
        ))}
      </ul>
      <ProductsCta />
      <HubLinks current="/tools" />
    </ToolLayout>
  );
}
