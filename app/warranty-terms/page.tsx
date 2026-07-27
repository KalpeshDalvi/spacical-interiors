import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Warranty Terms & Conditions | Spacical Interiors",
  description: "Warranty coverage, exclusions and claims for Spacical Interiors products and services.",
};

const coverage = [
  ["Modular & semi-modular kitchens, storage and wardrobes", "10 years", "Cabinets, shutters, drawers, panels, hardware and accessories supplied by Spacical; eligible repairs are free of cost."],
  ["Custom woodwork", "Up to 1 year", "0–3 months: 100%; 4–6 months: 75%; 7–12 months: 50% of eligible repair cost."],
  ["Spacical sofas, beds and other furniture", "3 years", "Applies to Spacical-branded products. Other products follow their manufacturer’s warranty."],
  ["Painting, gypsum false ceiling, electrical and plumbing", "Up to 1 year", "0–3 months: 100%; 4–6 months: 75%; 7–12 months: 50% of eligible repair cost, subject to category-specific conditions."],
  ["Decor & home-improvement products", "As per brand", "Coverage and claims are governed by the relevant manufacturer or Brand Partner."],
];

const conditions = [
  "The product must be fully paid for, properly maintained, used for normal domestic purposes, and remain at its original installed location.",
  "Keep the original contract or invoice, proof of complete payment, warranty record, and signed completion certificate.",
  "Warranty registration must be completed within 7 days of handover or move-in, whichever is earlier.",
  "Notify Spacical promptly after discovering a defect. Product-specific terms may require notice within 3 or 10 days.",
  "Do not repair, remove, tamper with, or modify the affected product before inspection by an authorised representative.",
  "Provide reasonable access to the property for inspection, testing, and approved repairs.",
  "The warranty applies to the original purchaser only and is not transferable.",
];

const exclusions = [
  "Normal wear and tear, ageing, fading, tarnishing, minor colour or texture variations, natural wood grain, knots, joint lines, and seasonal wood movement.",
  "Cuts, scratches, dents, stains, impact damage, rough handling, misuse, negligence, commercial use, overloading, or unintended use.",
  "Water leakage or spillage, dampness, humidity, heat, sunlight, smoke, corrosive matter, harsh cleaners, mould, mildew, or improper maintenance.",
  "Pests, animals, accidents, fire, flood, extreme weather, vandalism, structural movement, contamination, or events outside Spacical’s control.",
  "Products moved from their original position, incorrectly stored or assembled, or altered, repaired, retouched, or modified by unauthorised persons.",
  "Items not expressly included in coverage, including fabrics, leather, wallpapers, curtains, appliances and third-party fixtures.",
  "Labour, transport, dismantling, reassembly, relocation or work on surrounding materials unless expressly included in an accepted claim.",
];

export default function WarrantyTermsPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-brandDeep via-brandText to-brand py-24 text-cream">
        <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-brandAccent/20 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="relative mx-auto max-w-5xl px-6 text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-brandAccent">Yours for years</p>
          <h1 className="font-heading text-4xl text-white sm:text-6xl">Warranty Terms &amp; Conditions</h1>
          <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-cream/85 sm:text-lg">
            Warranty coverage for products and services supplied by Spacical Interiors.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="section-inner max-w-5xl">
          <div className="rounded-3xl border border-brand/15 bg-white p-6 shadow-card sm:p-10">
            <h2 className="font-heading text-3xl text-brandText">Coverage at a glance</h2>
            <p className="mt-3 leading-7 text-subtleText">
              Coverage begins from the handover, possession, move-in, or purchase date applicable to the product. Your invoice, proposal, warranty certificate, and product-specific terms determine final coverage.
            </p>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead><tr className="border-b-2 border-brand/20"><th className="px-4 py-4">Product or service</th><th className="px-4 py-4">Period</th><th className="px-4 py-4">Key terms</th></tr></thead>
                <tbody>{coverage.map(([product, period, terms]) => (
                  <tr key={product} className="border-b border-brand/10 align-top">
                    <td className="px-4 py-5 font-semibold text-brandText">{product}</td>
                    <td className="whitespace-nowrap px-4 py-5 text-brand">{period}</td>
                    <td className="px-4 py-5 leading-6 text-subtleText">{terms}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <TermsCard title="When the warranty applies" items={conditions} />
            <TermsCard title="What is not covered" items={exclusions} />
          </div>

          <div className="mt-10 rounded-3xl bg-brand/5 p-6 sm:p-10">
            <h2 className="font-heading text-3xl text-brandText">Category-specific terms</h2>
            <div className="mt-7 space-y-7 text-subtleText">
              <Term title="Modular systems">The 10-year warranty covers defects in materials and workmanship for listed modular and semi-modular components. Other installed products follow their manufacturer’s warranty. Repair does not restart the original warranty period.</Term>
              <Term title="Custom woodwork">Eligible defects include bulging of core material, bubbling or peeling of the top finish, patches in polish, malfunctioning hardware, and other manufacturing defects approved after inspection. Matching finishes depend on availability.</Term>
              <Term title="Furniture">The 3-year coverage applies to Spacical-branded sofa structures, foam and cushion materials, beds, and other furniture. Upholstery fabric, leather, tufted buttons, normal cushion softening, and damage from moving assembled furniture are excluded.</Term>
              <Term title="On-site services">Painting, false-ceiling, electrical, and plumbing claims are subject to inspection, any stated minimum project-value or surface-area requirements, approved materials, correct use, and the absence of structural, supply, leakage, or third-party causes.</Term>
              <Term title="Brand Partner products">Lighting, mirrors, decorative items, sanitaryware, automation, security products, tiles and flooring follow the relevant brand’s policy. Spacical may assist with coordination, but the Brand Partner determines coverage.</Term>
            </div>
          </div>

          <div className="mt-10 rounded-3xl border border-brand/15 bg-white p-6 sm:p-10">
            <h2 className="font-heading text-3xl text-brandText">How to make a claim</h2>
            <ol className="mt-7 grid gap-5 sm:grid-cols-3">
              <Step number="1" title="Notify us">Email or call promptly with your name, project ID, invoice, affected product, and defect details.</Step>
              <Step number="2" title="Share evidence">Provide proof of purchase and payment, the completion certificate, and clear photographs or video.</Step>
              <Step number="3" title="Allow inspection">An authorised representative will inspect the issue and determine the available remedy.</Step>
            </ol>
            <div className="mt-8 flex flex-wrap gap-4">
              <a className="btn-primary" href="mailto:info@spacicalinteriors.com">Email a warranty claim</a>
              <Link className="btn-secondary" href="/contact">Contact Spacical</Link>
            </div>
          </div>

          <div className="mt-10 space-y-8 text-sm leading-7 text-subtleText">
            <Term title="Repair and replacement">Spacical will inspect a reported defect and may approve repair or replacement of the affected component. Remedies depend on current products and material availability. A comparable component may be used for discontinued products, and exact colour, grain, texture or finish matching cannot be guaranteed. Coverage continues only for the balance of the original period.</Term>
            <Term title="Limitation">To the extent permitted by applicable law, responsibility under an accepted claim will not exceed the affected product’s purchase price or replacement. Spacical is not responsible for indirect, incidental, special, punitive, or consequential loss. Nothing excludes rights that cannot lawfully be excluded.</Term>
            <p className="rounded-2xl border border-brand/10 bg-brand/5 p-5">These online terms summarise the Spacical Warranty Booklet. The certificate, signed contract, invoice, approved scope, and product or Brand Partner terms issued for your project govern where more specific terms apply.</p>
          </div>
        </div>
      </section>
    </>
  );
}

function TermsCard({ title, items }: { title: string; items: string[] }) {
  return <div className="rounded-3xl border border-brand/10 bg-white p-6 shadow-card sm:p-8"><h2 className="font-heading text-2xl text-brandText">{title}</h2><ul className="mt-6 space-y-4">{items.map((item) => <li key={item} className="flex gap-3 text-sm leading-6 text-subtleText"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand" /><span>{item}</span></li>)}</ul></div>;
}

function Term({ title, children }: { title: string; children: React.ReactNode }) {
  return <div><h3 className="font-heading text-xl text-brandText">{title}</h3><p className="mt-2 leading-7">{children}</p></div>;
}

function Step({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return <li className="list-none rounded-2xl bg-brand/5 p-5"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand font-semibold text-white">{number}</span><h3 className="mt-4 font-semibold text-brandText">{title}</h3><p className="mt-2 text-sm leading-6 text-subtleText">{children}</p></li>;
}
