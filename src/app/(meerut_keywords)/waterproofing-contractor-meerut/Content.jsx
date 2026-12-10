// app/(meerut_keywords)/waterproofing-contractor-in-meerut/Content.jsx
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
const link = "text-blue-600 underline hover:text-blue-800";
const faqQ = "text-lg font-semibold text-gray-900 mb-1";

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className={h2Main}>
            How to Choose the Person Who Will Actually Do the Work
          </h2>

          <p className={p}>
            Waterproofing is one of the few building jobs where the result
            depends almost entirely on the hands that do it. The same product,
            applied by two different crews, can give you ten dry monsoons or one
            leaky roof. That is why choosing the contractor matters more than
            choosing the brand on the bucket.
          </p>
          <p className={p}>
            This guide is written from the owner&apos;s side. It explains the
            kinds of contractors you will meet, what a proper work agreement
            should say, how to judge a crew before the job starts, how payments
            should work and how MTBOSS handles waterproofing enquiries.
          </p>
          <p className={p}>
            MTBOSS Construction Private Limited is a Moradabad-based architect,
            interior designer and construction company that builds residential
            projects from affordable housing to luxury villas, serving
            Moradabad and Bareilly with quality work, transparent pricing and
            on-time delivery.
          </p>

          <h2 className={h2}>Three Kinds of Waterproofing Contractors You Will Meet</h2>
          <div className={wrap}>
            <table className={table}>
              <thead className={thead}>
                <tr>
                  <th className={th}>Type</th>
                  <th className={th}>How they work</th>
                  <th className={th}>Strength</th>
                  <th className={th}>Risk to watch</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                <tr><td className={tdb}>Individual applicator</td><td className={td}>One person or a small crew, quotes per square foot</td><td className={td}>Low price, quick start</td><td className={td}>No inspection, no paperwork, no accountability</td></tr>
                <tr><td className={tdb}>Product dealer&apos;s team</td><td className={td}>Applies the dealer&apos;s product</td><td className={td}>Familiar with that product</td><td className={td}>May recommend that product for every problem</td></tr>
                <tr><td className={tdb}>Construction or repair company</td><td className={td}>Inspection, diagnosis, planned treatment and restoration</td><td className={td}>Complete scope and coordination</td><td className={td}>Check that the team doing the work is trained</td></tr>
              </tbody>
            </table>
          </div>
          <p className={p}>
            A company like MTBOSS belongs in the third group, where inspection,
            planning, civil repair and restoration sit under one roof.
          </p>

          <h2 className={h2}>MTBOSS Construction Private Limited</h2>
          <ul className={ul}>
            <li>A Moradabad-based company offering construction services, doorstep home services, verified property transactions and building materials under one company.</li>
            <li>Office at Harthala, Kanth Road, Behind KR Collection, near Domino&apos;s, Moradabad.</li>
            <li>Serving Moradabad and Bareilly with residential projects from affordable housing to luxury villas.</li>
            <li>A project gallery and blog on the website let prospective clients review completed work.</li>
          </ul>

          <h2 className={h2}>Waterproofing Work You Can Discuss with MTBOSS (Meerut Enquiries)</h2>
          <ul className={ul}>
            <li><strong>Leak inspection and diagnosis:</strong> Tracing where water enters and why.</li>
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

          <h2 className={h2}>What a Good Contractor Does Before Quoting</h2>
          <p className={p}>
            A serious contractor will not quote over the phone for a leak.
            Expect these steps first:
          </p>
          <ul className={ul}>
            <li><strong>Questions:</strong> When does the leak appear? How old is the building? What has been tried?</li>
            <li><strong>Inspection:</strong> A look at the roof, walls, drains, pipes and wet areas.</li>
            <li><strong>Diagnosis:</strong> An explanation of the likely cause in plain language.</li>
            <li><strong>Options:</strong> More than one method where suitable, with reasons.</li>
            <li><strong>Written scope:</strong> What will be done, in which area, in what order.</li>
          </ul>
          <p className={p}>
            If a contractor skips these steps and names a rate at once, treat
            the number with caution.
          </p>

          <h2 className={h2}>The Work Agreement: Twelve Points to Check</h2>
          <p className={p}>
            An agreement protects you and the contractor. Before work begins,
            make sure it covers:
          </p>
          <ol className={ol}>
            <li>Areas to be treated, listed one by one.</li>
            <li>Method for each area and the reason for choosing it.</li>
            <li>Surface preparation, including cleaning and crack repair.</li>
            <li>Materials, by name and grade.</li>
            <li>Number of layers and the time between them.</li>
            <li>Curing time before the area is used or tiled.</li>
            <li>Testing, such as a water test where suitable.</li>
            <li>Restoration of tiles, plaster and paint, included or excluded.</li>
            <li>Schedule, with start and completion dates.</li>
            <li>Payment stages, tied to progress.</li>
            <li>Warranty terms, including what is covered, for how long and what voids it.</li>
            <li>Exclusions, stated plainly so nothing surprises you later.</li>
          </ol>
          <p className={p}>
            Ask the contractor to explain each point in simple words before you
            sign.
          </p>

          <h2 className={h2}>Judging a Crew Before the Job Begins</h2>
          <ul className={ul}>
            <li><strong>Ask who will apply the treatment.</strong> The person who quotes is not always the person who works.</li>
            <li><strong>Ask about subcontracting.</strong> If work is outsourced, ask who supervises it.</li>
            <li><strong>Check the tools and materials plan.</strong> Proper work needs proper equipment and storage.</li>
            <li><strong>Look at past work.</strong> Ask for completed jobs and speak to a client whose job is a monsoon old.</li>
            <li><strong>Watch how they inspect.</strong> A careful inspection is a good sign of careful application.</li>
            <li><strong>Notice how they treat your property.</strong> Protection of floors and furniture shows professionalism.</li>
          </ul>

          <h2 className={h2}>Questions to Ask Any Waterproofing Contractor</h2>
          <ul className={ul}>
            <li>Will you inspect my building before giving a price?</li>
            <li>What do you think is causing my leak?</li>
            <li>Which method will you use in each area, and why?</li>
            <li>How will you prepare the surface?</li>
            <li>How many layers will you apply, and how long between layers?</li>
            <li>Which materials and grades will you use?</li>
            <li>Who will be on site every day?</li>
            <li>Will you test the treated area with water?</li>
            <li>What does the warranty cover, and what voids it?</li>
            <li>What happens if the leak returns?</li>
            <li>Who handles restoration of tiles, plaster and paint?</li>
            <li>How will you protect my property during work?</li>
          </ul>

          <h2 className={h2}>Red Flags in a Contractor</h2>
          <ul className={ul}>
            <li>A fixed rate quoted without seeing the building.</li>
            <li>The same product recommended for every problem.</li>
            <li>No talk of cracks, slopes, joints or preparation.</li>
            <li>A warranty that is only spoken, not written.</li>
            <li>No curing time or testing plan.</li>
            <li>An unusually low price with no scope.</li>
            <li>A large advance demanded before work starts.</li>
            <li>No completed work to show.</li>
            <li>A promise that the leak will &quot;never&quot; return.</li>
            <li>Pressure to start the same day.</li>
          </ul>

          <h2 className={h2}>How Payments Should Work</h2>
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
                <tr><td className={tdb}>Preparation</td><td className={td}>Surface cleaned, cracks repaired, slopes corrected</td><td className={td}>Payment tied to completion of preparation</td></tr>
                <tr><td className={tdb}>Application</td><td className={td}>Layers applied as agreed</td><td className={td}>Payment tied to completed application</td></tr>
                <tr><td className={tdb}>Curing and testing</td><td className={td}>Curing time passes, test done</td><td className={td}>Payment after the test result is reviewed</td></tr>
                <tr><td className={tdb}>Restoration and handover</td><td className={td}>Finishing work done, walk-through completed</td><td className={td}>Final payment after handover and warranty documents</td></tr>
              </tbody>
            </table>
          </div>
          <p className={p}>
            Avoid paying most of the amount before the work is done. Ask for
            proper invoices for every payment.
          </p>

          <h2 className={h2}>Roof and Terrace: Where Most Jobs Begin</h2>
          <p className={p}>
            Roofs face sun, rain and heat swings every day. Typical entry points
            include cracks in the slab or screed, failed coatings, poor slope,
            blocked drains and weak joints around parapets, pipes and tank
            stands. A contractor should address slope, cracks and joints first,
            then apply the chosen system and allow curing.
          </p>

          <h2 className={h2}>Bathrooms and Wet Areas: Where Leaks Travel Down</h2>
          <p className={p}>
            Bathroom leaks rarely stay in the bathroom. They pass through the
            slab and show on the ceiling below. Causes include failed floor
            treatment, open joints at wall-floor junctions, leaking pipes and
            fittings, poor slope and gaps around waste pipes. If a pipe is
            leaking, it must be repaired first, because no coating can fix a
            pipe.
          </p>

          <h2 className={h2}>Walls and Facades: Water Entering from the Outside</h2>
          <p className={p}>
            External walls absorb rain through hairline cracks, weak plaster and
            open joints around windows and balconies. Internal damp patches may
            also come from pipes inside the wall or moisture rising from the
            ground. A contractor who separates these causes before treating
            saves you from repeating the work.
          </p>

          <h2 className={h2}>Methods Commonly Used and Where They Fit</h2>
          <div className={wrap}>
            <table className={table}>
              <thead className={thead}>
                <tr>
                  <th className={th}>Method</th>
                  <th className={th}>Commonly used for</th>
                  <th className={th}>What to ask the contractor</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                <tr><td className={tdb}>Cementitious coating</td><td className={td}>Bathrooms, tanks, basements</td><td className={td}>Number of coats and curing time?</td></tr>
                <tr><td className={tdb}>Polymer-modified coating</td><td className={td}>Terraces, balconies, walls</td><td className={td}>How does it handle movement and sunlight?</td></tr>
                <tr><td className={tdb}>Membrane system</td><td className={td}>Large roofs and exposed areas</td><td className={td}>Who installs it, and how are joints sealed?</td></tr>
                <tr><td className={tdb}>Crystalline treatment</td><td className={td}>Concrete structures and basements</td><td className={td}>Is the concrete sound enough?</td></tr>
                <tr><td className={tdb}>Injection grouting</td><td className={td}>Active leaks and cracks</td><td className={td}>How will the repair be tested?</td></tr>
                <tr><td className={tdb}>Slope screed or brickbat coba</td><td className={td}>Roofs needing better drainage</td><td className={td}>Will extra load suit the structure?</td></tr>
              </tbody>
            </table>
          </div>
          <p className={p}>
            The method should follow the diagnosis, not the contractor&apos;s
            habit.
          </p>

          <h2 className={h2}>The Waterproofing Process Done Properly</h2>
          <ol className={ol}>
            <li>Inspection and diagnosis.</li>
            <li>Method and material selection.</li>
            <li>Written scope and agreement.</li>
            <li><strong>Surface preparation:</strong> Cleaning, crack repair, slope correction and joint sealing.</li>
            <li>Application in the agreed layers.</li>
            <li>Curing for the stated time.</li>
            <li>Testing where suitable.</li>
            <li>Restoration of tiles, plaster and paint as agreed.</li>
            <li>Handover with a walk-through and warranty terms in writing.</li>
          </ol>

          <h2 className={h2}>What You Should Receive from the Contractor</h2>
          <ul className={ul}>
            <li>Inspection notes and photos.</li>
            <li>Written scope of work.</li>
            <li>Material and layer details.</li>
            <li>Itemised quotation with area, rate and cost.</li>
            <li>Schedule and curing time.</li>
            <li>Warranty terms in writing.</li>
            <li>Test confirmation where applicable.</li>
            <li>Proper invoices.</li>
            <li>Handover checklist.</li>
          </ul>

          <h2 className={h2}>Safety and Site Conduct</h2>
          <p className={p}>
            Waterproofing often involves working at height, handling chemicals
            and cutting into surfaces. A professional contractor should:
          </p>
          <ul className={ul}>
            <li><strong>Protect workers</strong> working on roofs and edges.</li>
            <li><strong>Protect your property:</strong> Cover floors, furniture and vehicles.</li>
            <li>Store materials properly and keep the site tidy.</li>
            <li>Handle chemicals responsibly, with ventilation in closed spaces.</li>
            <li>Keep neighbours in mind, especially in flats and shared buildings.</li>
            <li>Clean up at the end of each day and at completion.</li>
          </ul>

          <h2 className={h2}>Scheduling Around the Monsoon</h2>
          <div className={wrap}>
            <table className={table}>
              <thead className={thead}>
                <tr>
                  <th className={th}>Period</th>
                  <th className={th}>What to plan</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                <tr><td className={tdb}>Before the rains</td><td className={td}>Best time to inspect, repair and waterproof roofs and terraces</td></tr>
                <tr><td className={tdb}>During the rains</td><td className={td}>Inspect and record leaks; urgent repairs only where conditions allow</td></tr>
                <tr><td className={tdb}>After the rains</td><td className={td}>Surfaces dry out, making it a good time for treatment</td></tr>
                <tr><td className={tdb}>Winter</td><td className={td}>Comfortable for application and curing</td></tr>
                <tr><td className={tdb}>Summer</td><td className={td}>Check for heat cracks and plan work ahead of the next rains</td></tr>
              </tbody>
            </table>
          </div>
          <p className={p}>Book early. Good crews get busy just before the monsoon.</p>

          <h2 className={h2}>Waterproofing for New Construction Versus Old Buildings</h2>
          <h3 className={h3}>New construction</h3>
          <ul className={ul}>
            <li>Plan slopes, drains, sunk slabs and joints along with the structure.</li>
            <li>Coordinate plumbing and electrical work so nothing damages the waterproofing later.</li>
            <li>Treat waterproofing as part of the build, not an afterthought.</li>
          </ul>
          <h3 className={h3}>Old buildings</h3>
          <ul className={ul}>
            <li>Inspect for failed coatings, cracks and drainage problems.</li>
            <li>Combine crack repair, slope correction, new treatment and restoration.</li>
            <li>Check plumbing, since pipe leaks can look like waterproofing failures.</li>
          </ul>

          <h2 className={h2}>How MTBOSS Approaches Waterproofing Work</h2>
          <ul className={ul}>
            <li><strong>Listen first:</strong> You describe the leak and share photos.</li>
            <li><strong>Inspect and diagnose:</strong> The team studies the water path and likely causes.</li>
            <li><strong>Explain plainly:</strong> Findings and options are shared simply.</li>
            <li><strong>Quote item-wise:</strong> Areas, methods, materials and exclusions are written down.</li>
            <li><strong>Prepare thoroughly:</strong> Surfaces are cleaned and cracks repaired.</li>
            <li><strong>Apply and cure carefully:</strong> Layers and curing time follow the agreement.</li>
            <li><strong>Test and restore:</strong> Testing where suitable and finishing as agreed.</li>
            <li><strong>Stay available:</strong> Questions after handover are welcome.</li>
          </ul>

          <h2 className={h2}>Choose Your Waterproofing Package</h2>
          <ul className={ul}>
            <li><strong>Inspection and advice package:</strong> Findings and recommendations.</li>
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
            <li><strong>First:</strong> Roof and terrace.</li>
            <li><strong>Second:</strong> Bathrooms and wet areas.</li>
            <li><strong>Third:</strong> Cracks and external walls.</li>
            <li><strong>Fourth:</strong> Plumbing checks.</li>
            <li><strong>Fifth:</strong> Drainage and slopes.</li>
            <li><strong>Sixth:</strong> Water tanks.</li>
            <li><strong>Seventh:</strong> Paint and restoration.</li>
          </ol>
          <p className={p}>
            Start with the free{" "}
            <a href="https://www.mtboss.in/calculator" className={link}>
              MTBOSS Budget Calculator
            </a>{" "}
            on our website, then request a detailed quote after discussion of
            your project.
          </p>

          <h2 className={h2}>Meerut Notes for Waterproofing Work</h2>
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

          <h2 className={h2}>How a Waterproofing Enquiry Moves Forward with MTBOSS</h2>
          <ul className={ul}>
            <li><strong>Step 1: Enquiry.</strong> Call, WhatsApp or use the website with photos of the leak and your location.</li>
            <li><strong>Step 2: Budget Calculator.</strong> The free Budget Calculator on our website gives a starting estimate for related work.</li>
            <li><strong>Step 3: Details.</strong> Share building type, floors, affected areas and your Meerut locality. The team will confirm arrangements.</li>
            <li><strong>Step 4: Inspection plan.</strong> Site inspection is planned based on location and project.</li>
            <li><strong>Step 5: Diagnosis.</strong> Causes are identified and explained.</li>
            <li><strong>Step 6: Method selection.</strong> Treatments are proposed for each area.</li>
            <li><strong>Step 7: Itemised estimate.</strong> A clear item-wise cost outline is shared.</li>
            <li><strong>Step 8: Agreement.</strong> Scope, materials, timeline and warranty terms are written down.</li>
            <li><strong>Step 9: Preparation.</strong> Surfaces are cleaned and cracks repaired.</li>
            <li><strong>Step 10: Application.</strong> Treatments are applied in the agreed layers.</li>
            <li><strong>Step 11: Curing and testing.</strong> Curing time is respected and testing is done where suitable.</li>
            <li><strong>Step 12: Restoration.</strong> Tiles, plaster and paint are restored as agreed.</li>
            <li><strong>Step 13: Handover.</strong> A final walk-through and warranty terms precede handover.</li>
          </ul>

          <h2 className={h2}>What Affects Waterproofing Cost in Meerut</h2>
          <ul className={ul}>
            <li>Area to be treated.</li>
            <li>Number of areas.</li>
            <li>Severity of the leak.</li>
            <li>Surface condition.</li>
            <li>Method chosen.</li>
            <li>Number of layers and material grade.</li>
            <li>Slope and drainage corrections.</li>
            <li>Access and height.</li>
            <li>Restoration needs.</li>
            <li>Plumbing repairs, if required.</li>
            <li>Timeline.</li>
          </ul>

          <h2 className={h2}>Common Mistakes When Hiring a Contractor</h2>
          <ul className={ul}>
            <li>Choosing only on the lowest rate per square foot.</li>
            <li>Accepting a quote without inspection.</li>
            <li>Not asking who will do the work.</li>
            <li>Skipping the written scope.</li>
            <li>Paying most of the amount in advance.</li>
            <li>Ignoring plumbing leaks.</li>
            <li>Using the treated area before curing is complete.</li>
            <li>Accepting a verbal warranty.</li>
            <li>Waiting until peak monsoon to act.</li>
          </ul>

          <h2 className={h2}>What to Share When You Enquire</h2>
          <ul className={ul}>
            <li>Photos of the leak.</li>
            <li><strong>When it appears:</strong> Only in rain, always or after water use.</li>
            <li>Building type and floors.</li>
            <li>Roof or terrace type and rough area.</li>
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
            <li><strong>Plain explanation:</strong> Causes and options explained simply.</li>
            <li><strong>Free Budget Calculator.</strong></li>
            <li><strong>Transparent estimates:</strong> Written, itemised quotes with scope and specifications stated clearly.</li>
            <li><strong>Residential range:</strong> From affordable homes to luxury villas under one company.</li>
            <li><strong>Engineering-led approach:</strong> Engineering excellence, transparent pricing and on-time delivery.</li>
            <li><strong>Visible track record:</strong> A project gallery and blog on our website.</li>
          </ul>

          <h2 className={h2}>Contact MTBOSS: Waterproofing Contractor Enquiries from Meerut</h2>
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
            Want a contractor who inspects before quoting? Send photos of your
            leak on WhatsApp today.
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
              <h3 className={faqQ}>1. How do I choose a waterproofing contractor in Meerut?</h3>
              <p>Choose one who inspects before quoting, explains the cause of the leak, names methods and materials in writing, tests the work, gives written warranty terms and links payments to progress.</p>
            </div>
            <div>
              <h3 className={faqQ}>2. Does MTBOSS provide waterproofing services in Meerut?</h3>
              <p>MTBOSS Construction Private Limited is a Moradabad-based architect, interior designer and construction company that serves Moradabad and Bareilly, and its services include waterproofing and repairs. Meerut clients can contact the team with their requirement, and the team will confirm availability and arrangements after discussion.</p>
            </div>
            <div>
              <h3 className={faqQ}>3. How much does a waterproofing contractor charge in Meerut?</h3>
              <p>It depends on the area, severity, surface condition, method and materials, so a clear figure is given after inspection and discussion. Use the free Budget Calculator on the MTBOSS website, or request a detailed quote.</p>
            </div>
            <div>
              <h3 className={faqQ}>4. Should I pay an advance to a waterproofing contractor?</h3>
              <p>Prefer payments tied to stages such as preparation, application, curing and handover, with the schedule written in the agreement.</p>
            </div>
            <div>
              <h3 className={faqQ}>5. What should a waterproofing warranty cover?</h3>
              <p>Ask what is covered, for how long, what conditions apply and what voids it, and get the terms in writing.</p>
            </div>
            <div>
              <h3 className={faqQ}>6. When is the best time to waterproof?</h3>
              <p>Before the monsoon is ideal, and winter is a good season for treatment and curing. Leaks that appear during the rains can be inspected and planned for the first dry period.</p>
            </div>
            <div>
              <h3 className={faqQ}>7. What should I send first to get a quote?</h3>
              <p>Photos of the leak, when it appears, building type and floors, age of the building, your locality and any past repairs.</p>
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