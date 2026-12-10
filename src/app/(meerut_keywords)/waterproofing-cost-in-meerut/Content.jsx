// app/(meerut_keywords)/waterproofing-cost-in-meerut/Content.jsx
import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const h2Main = "text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900";
const h2 = "text-2xl sm:text-3xl font-bold mt-10 mb-6 text-gray-900";
const h3 = "text-xl font-semibold mt-6 mb-3 text-gray-900";
const p = "text-gray-700 leading-relaxed mb-4";
const ul = "list-disc pl-6 space-y-2 text-gray-700 mb-4";
const ol = "list-decimal pl-6 space-y-2 text-gray-700 mb-4";
const wrap = "overflow-x-auto mb-6";
const table = "min-w-full border border-gray-200 text-sm sm:text-base";
const thead = "bg-gray-100";
const th = "border border-gray-200 px-4 py-2 text-left text-gray-900";
const tbody = "text-gray-700";
const td = "border border-gray-200 px-4 py-2";
const tdb = "border border-gray-200 px-4 py-2 font-medium text-gray-900";
const tdBlank = "border border-gray-200 px-4 py-4 min-w-[110px]";
const link = "text-blue-600 underline hover:text-blue-800";
const faqQ = "text-lg font-semibold text-gray-900 mb-1";

const compareRows = [
  "Did they inspect before quoting?",
  "Is the cause of the leak explained?",
  "Method named for each area?",
  "Material and grade named?",
  "Number of layers stated?",
  "Surface preparation described?",
  "Curing time stated?",
  "Water test included?",
  "Restoration included or excluded?",
  "Warranty terms in writing?",
  "Payment stages tied to progress?",
];

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className={h2Main}>
            What You Pay For, What Changes the Price and How to Compare Quotes
            Fairly
          </h2>

          <p className={p}>
            &quot;How much does waterproofing cost?&quot; is the first question
            almost every owner asks, and the honest answer is: it depends on
            what is wrong, where it is wrong and how it will be fixed. A small
            bathroom leak and a large leaking terrace are not the same job. A
            fresh roof needs less preparation than an old one with cracks and
            failed coatings. A quote given over the phone without inspection is
            a guess, and guesses tend to change once work begins.
          </p>
          <p className={p}>
            This guide does not throw a single number at you. It shows how
            waterproofing quotes are built, what makes them higher or lower, how
            to compare two or three offers fairly and how to avoid paying twice.
            Once you understand the logic, any quote becomes easier to judge.
          </p>
          <p className={p}>
            MTBOSS Construction Private Limited is a Moradabad-based architect,
            interior designer and construction company that builds residential
            projects from affordable housing to luxury villas, serving
            Moradabad and Bareilly with quality work, transparent pricing and
            on-time delivery.
          </p>

          <h2 className={h2}>Why a Single &quot;Rate per Square Foot&quot; Can Mislead</h2>
          <div className={wrap}>
            <table className={table}>
              <thead className={thead}>
                <tr>
                  <th className={th}>What you hear</th>
                  <th className={th}>What it may hide</th>
                  <th className={th}>What to ask</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                <tr><td className={tdb}>&quot;One rate for everything&quot;</td><td className={td}>Different areas need different methods</td><td className={td}>What method is proposed for each area?</td></tr>
                <tr><td className={tdb}>&quot;Very low rate&quot;</td><td className={td}>Fewer layers, thinner material or no preparation</td><td className={td}>How many layers, and what material grade?</td></tr>
                <tr><td className={tdb}>&quot;Rate includes everything&quot;</td><td className={td}>Exclusions explained only later</td><td className={td}>What is excluded, in writing?</td></tr>
                <tr><td className={tdb}>&quot;No inspection needed&quot;</td><td className={td}>The cause of the leak was never checked</td><td className={td}>Will you inspect before quoting?</td></tr>
                <tr><td className={tdb}>&quot;Lifetime guarantee&quot;</td><td className={td}>Terms with no paper</td><td className={td}>What exactly does the warranty cover?</td></tr>
              </tbody>
            </table>
          </div>

          <h2 className={h2}>MTBOSS Construction Private Limited</h2>
          <ul className={ul}>
            <li>A Moradabad-based company offering construction services, doorstep home services, verified property transactions and building materials under one company.</li>
            <li>Office at Harthala, Kanth Road, Behind KR Collection, near Domino&apos;s, Moradabad.</li>
            <li>Serving Moradabad and Bareilly with residential projects from affordable housing to luxury villas.</li>
            <li>A project gallery and blog on the website let prospective clients review completed work.</li>
          </ul>

          <h2 className={h2}>Waterproofing Work MTBOSS Can Quote for Meerut Enquiries</h2>
          <ul className={ul}>
            <li><strong>Leak inspection and diagnosis:</strong> Finding where and why water enters.</li>
            <li><strong>Roof and terrace waterproofing:</strong> Treatment, slope and drainage planning.</li>
            <li><strong>Bathroom and wet-area waterproofing:</strong> Floors, wall junctions and pipe openings.</li>
            <li><strong>Wall dampness treatment:</strong> Internal and external walls.</li>
            <li><strong>Balcony and sunshade treatment:</strong> Exposed areas that collect water.</li>
            <li><strong>Water tank treatment:</strong> Overhead and underground tanks.</li>
            <li><strong>Crack and joint repair:</strong> Sealing entry points before coating.</li>
            <li><strong>Plaster, tile and paint restoration:</strong> Finishing after treatment.</li>
            <li><strong>Waterproofing for new buildings:</strong> Planned from the design stage.</li>
            <li><strong>Renovation with waterproofing:</strong> Repair, remodelling and protection together.</li>
            <li><strong>Building materials:</strong> Available through the website&apos;s Shop Now section.</li>
          </ul>
          <p className={p}>
            Final scope for each project is discussed and confirmed with the
            MTBOSS team before work begins. Specialist treatments are
            coordinated with the relevant specialists.
          </p>

          <h2 className={h2}>How a Waterproofing Quote Is Built</h2>
          <p className={p}>
            Every honest quote follows the same logic. When a quote arrives,
            check that it shows each of these building blocks:
          </p>
          <div className={wrap}>
            <table className={table}>
              <thead className={thead}>
                <tr>
                  <th className={th}>Cost block</th>
                  <th className={th}>What it covers</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                <tr><td className={tdb}>Inspection and diagnosis</td><td className={td}>Time spent finding the cause</td></tr>
                <tr><td className={tdb}>Surface preparation</td><td className={td}>Cleaning, scraping old coatings, crack repair, joint sealing</td></tr>
                <tr><td className={tdb}>Slope and drainage work</td><td className={td}>Correcting water flow where needed</td></tr>
                <tr><td className={tdb}>Waterproofing material</td><td className={td}>The system chosen, in the layers specified</td></tr>
                <tr><td className={tdb}>Labour and application</td><td className={td}>Skilled work for each layer</td></tr>
                <tr><td className={tdb}>Curing and protection</td><td className={td}>Time and care so the layer sets properly</td></tr>
                <tr><td className={tdb}>Testing</td><td className={td}>Water test where suitable</td></tr>
                <tr><td className={tdb}>Restoration</td><td className={td}>Tiles, plaster, screed and paint after treatment</td></tr>
                <tr><td className={tdb}>Plumbing or civil repairs</td><td className={td}>Fixing leaking pipes or damaged masonry, if found</td></tr>
                <tr><td className={tdb}>Site handling</td><td className={td}>Access, safety, cleaning and waste removal</td></tr>
                <tr><td className={tdb}>Warranty and support</td><td className={td}>Written terms and after-work assistance</td></tr>
              </tbody>
            </table>
          </div>
          <p className={p}>
            A quote that lists only &quot;area multiplied by rate&quot; is not
            wrong by itself, but it should still tell you what the rate
            includes.
          </p>

          <h2 className={h2}>The Simple Formula Behind the Numbers</h2>
          <p className={p}>You can think of waterproofing cost as:</p>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4 text-gray-900 font-semibold">
            Treated area × rate for the chosen method and layers + preparation
            and repairs + restoration + extras
          </div>
          <p className={p}>Each part can change:</p>
          <ul className={ul}>
            <li><strong>Treated area</strong> includes the floor and, in bathrooms, the walls up to the specified height; for roofs, the parapet edges as well.</li>
            <li><strong>Rate</strong> depends on the method, material grade and number of layers.</li>
            <li><strong>Preparation and repairs</strong> depend on the condition of your surface.</li>
            <li><strong>Restoration</strong> depends on whether tiles, plaster and paint need to be removed and redone.</li>
            <li><strong>Extras</strong> include slope correction, drain changes, scaffolding or plumbing fixes.</li>
          </ul>

          <h2 className={h2}>What Pushes the Cost Up or Down</h2>
          <div className={wrap}>
            <table className={table}>
              <thead className={thead}>
                <tr>
                  <th className={th}>Factor</th>
                  <th className={th}>Effect on cost</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                <tr><td className={tdb}>Larger area</td><td className={td}>More material and labour</td></tr>
                <tr><td className={tdb}>Many separate areas</td><td className={td}>More setup time and travel</td></tr>
                <tr><td className={tdb}>Severe or long-standing leak</td><td className={td}>More diagnosis, preparation and repair</td></tr>
                <tr><td className={tdb}>Cracked or damaged surface</td><td className={td}>More crack repair and patching</td></tr>
                <tr><td className={tdb}>Poor slope or blocked drains</td><td className={td}>Slope and drainage correction needed</td></tr>
                <tr><td className={tdb}>Higher-grade material or more layers</td><td className={td}>Higher material and labour cost</td></tr>
                <tr><td className={tdb}>Tile removal and re-laying</td><td className={td}>Restoration cost added</td></tr>
                <tr><td className={tdb}>Height and difficult access</td><td className={td}>Scaffolding or extra safety needs</td></tr>
                <tr><td className={tdb}>Plumbing leaks</td><td className={td}>Pipe repair before waterproofing</td></tr>
                <tr><td className={tdb}>Urgent schedule</td><td className={td}>Less flexibility in planning</td></tr>
                <tr><td className={tdb}>Old coatings needing removal</td><td className={td}>More preparation time</td></tr>
              </tbody>
            </table>
          </div>

          <h2 className={h2}>Cost Drivers by Area</h2>
          <div className={wrap}>
            <table className={table}>
              <thead className={thead}>
                <tr>
                  <th className={th}>Area</th>
                  <th className={th}>What mainly drives the cost</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                <tr><td className={tdb}>Roof or terrace</td><td className={td}>Total area, slope correction, crack repair, number of layers, drain details</td></tr>
                <tr><td className={tdb}>Bathroom</td><td className={td}>Whether tiles must be lifted, pipe repairs, wall height treated, curing time</td></tr>
                <tr><td className={tdb}>External wall</td><td className={td}>Height, scaffolding, crack repair, plaster condition</td></tr>
                <tr><td className={tdb}>Internal wall</td><td className={td}>Source of moisture, plaster removal and repainting</td></tr>
                <tr><td className={tdb}>Balcony or sunshade</td><td className={td}>Slope, tile condition, edge details</td></tr>
                <tr><td className={tdb}>Water tank</td><td className={td}>Size, lining condition, access, cleaning</td></tr>
                <tr><td className={tdb}>Basement</td><td className={td}>Moisture source, drainage, wall and floor treatment</td></tr>
              </tbody>
            </table>
          </div>

          <h2 className={h2}>Cheap Now, Expensive Later: Where a Low Quote Can Cut Corners</h2>
          <p className={p}>
            A low price is not always a bad deal, but check what has been left
            out:
          </p>
          <ul className={ul}>
            <li><strong>No inspection:</strong> The cause remains unknown, so the leak may return.</li>
            <li><strong>No surface preparation:</strong> The coating sticks poorly and peels.</li>
            <li><strong>Fewer layers or thinner application:</strong> Protection wears out faster.</li>
            <li><strong>Unspecified material:</strong> You cannot verify what goes on your roof.</li>
            <li><strong>No curing time:</strong> The system never sets properly.</li>
            <li><strong>No testing:</strong> Leaks are discovered later, in the next rain.</li>
            <li><strong>No restoration:</strong> You pay separately for tiles and paint afterwards.</li>
            <li><strong>Verbal warranty:</strong> Nothing to rely on if a problem appears.</li>
          </ul>
          <p className={p}>
            When two quotes differ widely, compare these points before
            comparing the final amount.
          </p>

          <h2 className={h2}>How to Compare Two or Three Quotes Fairly</h2>
          <p className={p}>
            Use this simple table. Fill one column for each contractor:
          </p>
          <div className={wrap}>
            <table className={table}>
              <thead className={thead}>
                <tr>
                  <th className={th}>Question</th>
                  <th className={th}>Contractor A</th>
                  <th className={th}>Contractor B</th>
                  <th className={th}>Contractor C</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {compareRows.map((q) => (
                  <tr key={q}>
                    <td className={tdb}>{q}</td>
                    <td className={tdBlank}></td>
                    <td className={tdBlank}></td>
                    <td className={tdBlank}></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={p}>
            The best quote is the one that answers most of these questions
            clearly, not just the one with the lowest total.
          </p>

          <h2 className={h2}>What a Complete Quote Should Include</h2>
          <ul className={ul}>
            <li>Inspection notes and photos.</li>
            <li>List of areas with measurements.</li>
            <li>Method and material for each area.</li>
            <li>Number of layers and surface preparation.</li>
            <li>Itemised pricing with area, rate and amount.</li>
            <li>Exclusions, stated plainly.</li>
            <li>Schedule and curing time.</li>
            <li>Testing plan.</li>
            <li>Warranty terms in writing.</li>
            <li>Payment stages.</li>
          </ul>

          <h2 className={h2}>Payment Structure That Protects You</h2>
          <div className={wrap}>
            <table className={table}>
              <thead className={thead}>
                <tr>
                  <th className={th}>Stage</th>
                  <th className={th}>What should be done</th>
                  <th className={th}>Payment logic</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                <tr><td className={tdb}>Agreement</td><td className={td}>Scope and schedule signed</td><td className={td}>A modest booking amount, if any</td></tr>
                <tr><td className={tdb}>Preparation</td><td className={td}>Cleaning, repairs and slope correction</td><td className={td}>Payment after completion of preparation</td></tr>
                <tr><td className={tdb}>Application</td><td className={td}>Layers applied as agreed</td><td className={td}>Payment after completed application</td></tr>
                <tr><td className={tdb}>Curing and testing</td><td className={td}>Curing time passes, test done</td><td className={td}>Payment after the test result is reviewed</td></tr>
                <tr><td className={tdb}>Handover</td><td className={td}>Restoration and walk-through</td><td className={td}>Final payment with warranty documents</td></tr>
              </tbody>
            </table>
          </div>
          <p className={p}>
            Avoid paying most of the amount before the work is done, and ask for
            proper invoices.
          </p>

          <h2 className={h2}>Hidden Costs to Ask About Before You Agree</h2>
          <ul className={ul}>
            <li>Tile removal and re-laying in bathrooms and balconies.</li>
            <li>Plaster repair where walls are damaged.</li>
            <li>Repainting after wall treatment.</li>
            <li>Scaffolding or access equipment for high walls.</li>
            <li>Plumbing repair if a pipe is found leaking.</li>
            <li>Slope correction on roofs.</li>
            <li>Drain changes to help water flow away.</li>
            <li>Debris removal and cleaning.</li>
            <li>Re-inspection or testing if the first test fails.</li>
            <li>Price changes if the scope grows after work starts.</li>
          </ul>
          <p className={p}>
            Ask the contractor to state clearly which of these are included.
          </p>

          <h2 className={h2}>Waterproofing During Construction Versus Repairing Later</h2>
          <div className={wrap}>
            <table className={table}>
              <thead className={thead}>
                <tr>
                  <th className={th}>Situation</th>
                  <th className={th}>Typical cost behaviour</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                <tr><td className={tdb}>Planned during construction</td><td className={td}>Lower cost, because waterproofing is built in with the structure</td></tr>
                <tr><td className={tdb}>Repair of a minor leak caught early</td><td className={td}>Moderate cost, since the damage is limited</td></tr>
                <tr><td className={tdb}>Repair after long-term seepage</td><td className={td}>Higher cost, with plaster, paint and sometimes structural repair</td></tr>
                <tr><td className={tdb}>Repeated cheap patches</td><td className={td}>Often the highest cost over the years</td></tr>
              </tbody>
            </table>
          </div>
          <p className={p}>
            Waterproofing a new building properly at the start is usually the
            most economical choice.
          </p>

          <h2 className={h2}>Ways to Manage Cost Without Cutting Quality</h2>
          <ul className={ul}>
            <li>Treat the worst area first, then plan the rest in phases.</li>
            <li><strong>Combine jobs:</strong> Roof, wall and bathroom work together can save repeated setup.</li>
            <li><strong>Plan with other renovation:</strong> If tiles are being replaced anyway, waterproof at the same time.</li>
            <li><strong>Book before the rush:</strong> Pre-monsoon periods are busy.</li>
            <li><strong>Fix plumbing leaks first:</strong> It prevents paying for treatment that will fail.</li>
            <li><strong>Keep drains clean:</strong> Small maintenance prevents big repairs.</li>
            <li><strong>Do not skip preparation:</strong> It is the cheapest part of a lasting result.</li>
          </ul>
          <p className={p}>Ask for a phase-wise plan if your budget is tight.</p>

          <h2 className={h2}>Questions to Ask Before You Accept a Quote</h2>
          <ul className={ul}>
            <li>Did you inspect my building before pricing?</li>
            <li>What is causing my leak?</li>
            <li>Which method is used in each area, and why?</li>
            <li>How many layers, and what material grade?</li>
            <li>How is the surface prepared?</li>
            <li>What is included, and what is excluded?</li>
            <li>Is restoration of tiles, plaster and paint included?</li>
            <li>What does the warranty cover?</li>
            <li>How are payments linked to progress?</li>
            <li>What happens if extra work is found?</li>
          </ul>

          <h2 className={h2}>Red Flags in Cost Discussions</h2>
          <ul className={ul}>
            <li>A fixed price over the phone without any inspection.</li>
            <li>One rate for all areas and problems.</li>
            <li>No written scope.</li>
            <li>Refusal to name materials and layers.</li>
            <li>A large advance before work starts.</li>
            <li>Warranty promises with nothing in writing.</li>
            <li>Pressure to accept &quot;today&apos;s price&quot;.</li>
            <li>No completed work to show.</li>
          </ul>

          <h2 className={h2}>How MTBOSS Approaches Waterproofing Estimates</h2>
          <ul className={ul}>
            <li><strong>Listen first:</strong> You describe the leak and share photos.</li>
            <li><strong>Inspect and diagnose:</strong> The team studies the water path and likely causes.</li>
            <li><strong>Explain plainly:</strong> Findings and options are shared in simple language.</li>
            <li><strong>Quote item-wise:</strong> Areas, methods, materials, preparation and exclusions are written down.</li>
            <li><strong>Offer choices:</strong> Options may be presented for different budgets and priorities, where suitable.</li>
            <li><strong>Plan in phases if needed:</strong> Work can be staged, starting with the worst areas.</li>
            <li><strong>Stay transparent:</strong> Changes in scope are discussed before they affect the bill.</li>
            <li><strong>Support afterwards:</strong> Questions after handover are welcome.</li>
          </ul>

          <h2 className={h2}>Choose Your Waterproofing Package</h2>
          <ul className={ul}>
            <li><strong>Inspection and advice package:</strong> Findings and recommendations to help you decide.</li>
            <li><strong>Single-area package:</strong> One roof section, bathroom or wall.</li>
            <li><strong>Roof and terrace package:</strong> Slope, drainage and waterproofing together.</li>
            <li><strong>Wet-area package:</strong> Bathrooms, kitchens and balconies.</li>
            <li><strong>Tank package:</strong> Overhead or underground tanks.</li>
            <li><strong>Whole-house package:</strong> All vulnerable areas treated together.</li>
            <li><strong>New construction package:</strong> Waterproofing planned into the build.</li>
            <li><strong>Renovation package:</strong> Repair, waterproofing and restoration together.</li>
            <li><strong>Phase-wise plan:</strong> Work in stages, starting with the worst areas.</li>
          </ul>
          <p className={p}>
            Scope and specifications are agreed in writing before work begins,
            so you know exactly what is included.
          </p>

          <h2 className={h2}>Budget Priorities</h2>
          <ol className={ol}>
            <li><strong>First: Roof and terrace.</strong> Water from above damages everything below.</li>
            <li><strong>Second: Bathrooms and wet areas.</strong> Leaks travel to the rooms underneath.</li>
            <li><strong>Third: Cracks and external walls.</strong> Sealing entry points protects interiors.</li>
            <li><strong>Fourth: Plumbing checks.</strong> A leaking pipe cannot be fixed by coating.</li>
            <li><strong>Fifth: Drainage and slopes.</strong> Water must leave the roof quickly.</li>
            <li><strong>Sixth: Water tanks.</strong> Protect stored water and nearby walls.</li>
            <li><strong>Seventh: Paint and restoration.</strong> Do this after the surface is dry and treated.</li>
          </ol>
          <p className={p}>
            Start with the free{" "}
            <a href="https://www.mtboss.in/calculator" className={link}>
              MTBOSS Budget Calculator
            </a>{" "}
            on our website, then request a detailed quote after discussion of
            your project.
          </p>

          <h2 className={h2}>Meerut Notes That Influence Waterproofing Planning</h2>
          <ul className={ul}>
            <li><strong>Monsoon rain:</strong> Roofs, terraces and external walls are tested each year.</li>
            <li><strong>Humid weather:</strong> Moisture lingers, causing mould and peeling paint.</li>
            <li><strong>Hot summers:</strong> Heat expands roof surfaces and opens hairline cracks.</li>
            <li><strong>Cold, foggy winters:</strong> Cool walls can stay damp for long.</li>
            <li><strong>Older homes:</strong> Aged coatings and cracks are frequent leak sources.</li>
            <li><strong>Flats and multi-storey buildings:</strong> A leak may come from the floor above, so coordination matters.</li>
            <li><strong>Open terraces:</strong> Poor slope and blocked drains cause standing water.</li>
            <li><strong>Meerut enquiries:</strong> Meerut clients can reach MTBOSS by phone, WhatsApp or the website, and the team confirms project arrangements after discussion.</li>
          </ul>

          <h2 className={h2}>How a Cost Enquiry Moves Forward with MTBOSS</h2>
          <ul className={ul}>
            <li><strong>Step 1: Enquiry.</strong> Call, WhatsApp or use the website with photos of the leak and your location.</li>
            <li><strong>Step 2: Budget Calculator.</strong> The free Budget Calculator on our website gives a starting estimate for related work.</li>
            <li><strong>Step 3: Details.</strong> Share building type, floors, affected areas, rough sizes and your Meerut locality. The team will confirm arrangements.</li>
            <li><strong>Step 4: Inspection plan.</strong> Site inspection is planned based on location and project.</li>
            <li><strong>Step 5: Diagnosis.</strong> Causes are identified and explained.</li>
            <li><strong>Step 6: Method selection.</strong> Treatments are proposed for each area.</li>
            <li><strong>Step 7: Itemised estimate.</strong> A clear item-wise cost outline is shared.</li>
            <li><strong>Step 8: Review together.</strong> You can compare options, adjust scope and decide priorities.</li>
            <li><strong>Step 9: Agreement.</strong> Scope, materials, timeline, payment stages and warranty terms are written down.</li>
            <li><strong>Step 10: Preparation and application.</strong> Surfaces are prepared and treatments applied in agreed layers.</li>
            <li><strong>Step 11: Curing and testing.</strong> Curing time is respected and testing is done where suitable.</li>
            <li><strong>Step 12: Restoration.</strong> Tiles, plaster and paint are restored as agreed.</li>
            <li><strong>Step 13: Handover.</strong> A final walk-through and warranty terms precede handover.</li>
          </ul>

          <h2 className={h2}>Common Mistakes Owners Make About Cost</h2>
          <ul className={ul}>
            <li>Choosing the lowest quote without comparing scope.</li>
            <li>Accepting a price without inspection.</li>
            <li>Not asking what is excluded.</li>
            <li>Ignoring restoration costs.</li>
            <li>Skipping plumbing checks.</li>
            <li>Paying most of the amount in advance.</li>
            <li>Accepting a verbal warranty.</li>
            <li>Delaying treatment until damage spreads.</li>
          </ul>

          <h2 className={h2}>What to Share to Get an Accurate Quote</h2>
          <ul className={ul}>
            <li>Photos of the leak, inside and outside.</li>
            <li><strong>When it appears:</strong> Only in rain, always or after water use.</li>
            <li>Building type and floors.</li>
            <li>Rough size of each affected area.</li>
            <li>Roof or terrace type.</li>
            <li>Age of the building.</li>
            <li>Past repairs or coatings.</li>
            <li>Your Meerut locality.</li>
            <li>Budget range and timeline.</li>
          </ul>

          <h2 className={h2}>More MTBOSS Services for Homeowners</h2>
          <ul className={ul}>
            <li><strong>Construction and renovation:</strong> New homes, extra floors, remodelling, repairs and waterproofing.</li>
            <li><strong>Property services:</strong> Verified property buying, selling and renting.</li>
            <li><strong>Doorstep home services:</strong> Electrician, plumber, AC repair, pest control, painter and carpenter services.</li>
            <li><strong>Building materials:</strong> Cement, steel, bricks, tiles and more through the Shop Now section of the website.</li>
          </ul>

          <h2 className={h2}>Why Consider MTBOSS</h2>
          <ul className={ul}>
            <li><strong>Architect, interior designer and builder:</strong> Design, repair and construction knowledge together.</li>
            <li><strong>Team approach:</strong> Civil, plumbing, electrical, carpentry and painting coordinated, which helps reduce delays and repeat work.</li>
            <li><strong>Construction know-how:</strong> Waterproofing planned with an understanding of how buildings are made.</li>
            <li><strong>Plain explanation:</strong> Causes, options and costs explained simply.</li>
            <li><strong>Free Budget Calculator.</strong></li>
            <li><strong>Transparent estimates:</strong> Written, itemised quotes with scope and specifications stated clearly.</li>
            <li><strong>Residential range:</strong> From affordable homes to luxury villas under one company.</li>
            <li><strong>Engineering-led approach:</strong> Engineering excellence, transparent pricing and on-time delivery.</li>
            <li><strong>Visible track record:</strong> A project gallery and blog on our website.</li>
          </ul>

          <h2 className={h2}>Contact MTBOSS: Waterproofing Cost Enquiries from Meerut</h2>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6 text-gray-700 space-y-1">
            <p>Website: <a href="https://www.mtboss.in" className={link}>www.mtboss.in</a></p>
            <p>Phone: <a href="tel:+919458410866" className={link}>+91 94584 10866</a></p>
            <p>WhatsApp: <a href="https://wa.me/9458410866" className={link}>https://wa.me/9458410866</a></p>
            <p>Email: <a href="mailto:mtboss2016@gmail.com" className={link}>mtboss2016@gmail.com</a></p>
            <p>Office Address: Harthala, Kanth Road, Behind KR Collection, near Domino&apos;s, Moradabad, Uttar Pradesh, India</p>
          </div>
          <p className={p}>
            <strong>Useful pages:</strong>{" "}
            <a href="https://www.mtboss.in/quick/architecture-interior" className={link}>Architecture and interior</a>{" | "}
            <a href="https://www.mtboss.in/calculator" className={link}>Budget calculator</a>{" | "}
            <a href="https://www.mtboss.in/FeaturedProjects/ProjectGallery" className={link}>Project gallery</a>
          </p>
          <p className={p}>
            <strong>Free Quote:</strong> Use the &quot;Get a Construction
            Quote&quot; option on the website, or contact the team directly by
            phone or WhatsApp.
          </p>
          <p className="text-gray-900 font-semibold mb-6">
            Get a quote you can understand and compare. Send photos of your leak
            on WhatsApp today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mb-12">
            <a href="tel:+919458410866" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg text-center">
              Call now: +91 94584 10866
            </a>
            <a href="https://wa.me/9458410866" className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-3 rounded-lg text-center">
              WhatsApp your leak photos
            </a>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900">
            Frequently Asked Questions (FAQs)
          </h2>
          <div className="space-y-5 text-gray-700">
            <div>
              <h3 className={faqQ}>1. How much does waterproofing cost in Meerut?</h3>
              <p>It depends on the area, severity of the leak, surface condition, method, material grade and restoration needs, so a clear figure is given after inspection and discussion. Use the free Budget Calculator on the MTBOSS website, or request a detailed quote.</p>
            </div>
            <div>
              <h3 className={faqQ}>2. Why do waterproofing quotes differ so much?</h3>
              <p>Quotes differ in method, material grade, number of layers, surface preparation, restoration and warranty. Compare these points, not just the final total.</p>
            </div>
            <div>
              <h3 className={faqQ}>3. Does MTBOSS provide waterproofing services in Meerut?</h3>
              <p>MTBOSS Construction Private Limited is a Moradabad-based architect, interior designer and construction company that serves Moradabad and Bareilly, and its services include waterproofing and repairs. Meerut clients can contact the team with their requirement, and the team will confirm availability and arrangements after discussion.</p>
            </div>
            <div>
              <h3 className={faqQ}>4. Is the lowest waterproofing quote the best?</h3>
              <p>Not always. A low quote may leave out preparation, layers, testing or restoration, and the leak can return. Compare scope before price.</p>
            </div>
            <div>
              <h3 className={faqQ}>5. Can I pay in stages?</h3>
              <p>Prefer stage-wise payments tied to preparation, application, curing and handover, with the schedule written in the agreement.</p>
            </div>
            <div>
              <h3 className={faqQ}>6. Can waterproofing be done in phases to manage budget?</h3>
              <p>Yes. You can start with the worst area, such as the roof or a leaking bathroom, and plan the rest later.</p>
            </div>
            <div>
              <h3 className={faqQ}>7. What should I send first to get a quote?</h3>
              <p>Photos of the leak, when it appears, building type and floors, rough sizes of affected areas, age of the building, your locality and any past repairs.</p>
            </div>
          </div>
        </div>

        {/* Enquiry Section */}
        <div className="w-full lg:w-[380px] px-4 sm:px-8 lg:px-0 lg:pr-8 py-12 order-2 lg:order-2">
          <div className="lg:sticky lg:top-24">
            <LandingEnquiry />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Content;