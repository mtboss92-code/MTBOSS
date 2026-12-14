import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            How to Check a Builder Before You Hand Over Your Plot
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section>
              <p>
                Building a house or a commercial building is probably the
                largest spend of your life. Yet most people choose a builder in
                a few phone calls, on the strength of a nice brochure and a low
                per-square-foot rate. The problems appear later: walls that
                crack, delays that stretch for months, extra charges that were
                never discussed and a builder who stops picking up the phone.
              </p>
              <p className="mt-3">
                So this page does not hand out a title. It gives you a practical
                way to verify any builder in Meerut, including us: how to read a
                quote, what to see on a live site, which documents to ask for,
                how payments should be linked to progress and which warning
                signs mean you should walk away. MTBOSS Construction Private
                Limited is an architect, interior designer and construction
                company serving Moradabad and Bareilly. Because design,
                construction, waterproofing, repair and finishing sit with one
                team, we are glad to be checked against every point below.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Quick Answer: What Separates a Good Builder From a Poor One
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">What to check</th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">A good builder</th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">A warning sign</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Brief</td>
                      <td className="border border-gray-200 px-4 py-3">Asks about your plot, family, budget and timeline</td>
                      <td className="border border-gray-200 px-4 py-3">Quotes a rate before seeing the plot</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Plan</td>
                      <td className="border border-gray-200 px-4 py-3">Works from approved, detailed drawings</td>
                      <td className="border border-gray-200 px-4 py-3">Starts with a rough sketch</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Quote</td>
                      <td className="border border-gray-200 px-4 py-3">Itemised: structure, finishes, services, exclusions</td>
                      <td className="border border-gray-200 px-4 py-3">One per-square-foot figure</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Materials</td>
                      <td className="border border-gray-200 px-4 py-3">Names brand, grade and specification in writing</td>
                      <td className="border border-gray-200 px-4 py-3">&quot;Best quality&quot; with no details</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Payments</td>
                      <td className="border border-gray-200 px-4 py-3">Linked to completed stages</td>
                      <td className="border border-gray-200 px-4 py-3">Large advance, then time-based demands</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Site</td>
                      <td className="border border-gray-200 px-4 py-3">Named supervisor, regular visits, open to your inspection</td>
                      <td className="border border-gray-200 px-4 py-3">Keeps you away from the site</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Timeline</td>
                      <td className="border border-gray-200 px-4 py-3">Stage-wise dates with reasons for any delay</td>
                      <td className="border border-gray-200 px-4 py-3">&quot;Will finish soon&quot;</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">After handover</td>
                      <td className="border border-gray-200 px-4 py-3">Written terms for defects and repairs</td>
                      <td className="border border-gray-200 px-4 py-3">Silence after the last payment</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                An Honest Word About &quot;Best&quot;
              </h3>
              <p className="mb-3">
                Every builder says they are the best. We would rather you judge
                us on evidence. The right builder for your project is the one
                who:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Listens to your needs before quoting</li>
                <li>Explains the work in plain language</li>
                <li>Puts scope, specifications, price and timeline in writing</li>
                <li>Is open to inspection at every stage</li>
                <li>Is honest when something costs more or takes longer</li>
                <li>Stays accountable after handover</li>
              </ul>
              <p className="mt-3">
                If MTBOSS meets these points for your project, we would be glad
                to work with you. If another builder meets them better, choose
                them.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                MTBOSS Construction Private Limited at a Glance
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Architecture and interior design, building contractor, building elevation and renovation under one roof</li>
                <li>Waterproofing, repair, painting, plumbing, electrical, carpentry, tile and marble and false ceiling through the same company</li>
                <li>Office at Harthala, Kanth Road, Behind KR Collection, near Domino&apos;s, Moradabad</li>
                <li>Residential, commercial and renovation work in Moradabad and Bareilly</li>
                <li>A project gallery and blog on our website so you can review completed work</li>
                <li>A free online Budget Calculator to help you start planning costs</li>
              </ul>
              <p className="mt-3">
                Meerut clients can contact the team to confirm availability and
                arrangements for site visits.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Builder, Developer or Contractor: Know Who You Are Hiring
              </h3>
              <p className="mb-3">
                These words are used loosely, and the difference affects your
                risk.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Builder / construction company:</strong> Constructs a building on land you own, to a design and specification you agree. You hold the land and the approvals; the builder delivers the building.</li>
                <li><strong>Developer:</strong> Buys land, builds and sells flats or plots. You are a buyer, and different rules and registrations apply. Confirm the current requirements with the relevant authorities before paying.</li>
                <li><strong>Contractor:</strong> Often executes a specific part, such as brickwork, plastering or finishing, under your supervision.</li>
                <li><strong>Turnkey design-and-build firm:</strong> Designs, builds and finishes, so one team is responsible from the first sketch to handover.</li>
              </ul>
              <p className="mt-3">
                MTBOSS builds on your plot, and offers design, construction and
                finishing together or in selected stages. We do not sell flats.
                If you want to buy a ready flat, that is a different search, and
                we will say so plainly.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Grey Structure or Full Turnkey: Choose Your Scope
              </h3>
              <p className="mb-3">
                Before comparing builders, decide what you want built. Many
                quotes look cheap because they cover less.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Grey structure:</strong> Foundation, columns, slabs, brickwork and plastering. You arrange finishing, plumbing, electrical and interiors separately.</li>
                <li><strong>Structure with basic finishing:</strong> Adds flooring, doors, windows, basic plumbing and electrical, and paint.</li>
                <li><strong>Full turnkey:</strong> The building is handed over ready to live in, including finishes, fittings and often interiors.</li>
                <li><strong>Renovation or extension:</strong> Adding floors, rooms or upgrading an existing building.</li>
              </ul>
              <p className="mt-3">
                Grey structure suits owners who want control over every finish.
                Turnkey suits owners who want one team to deliver and one person
                to hold accountable. A good builder explains the trade-offs
                honestly and does not push the bigger package.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The 10-Point Checklist for Choosing a Builder in Meerut
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900">1. Do They Ask About Your Plot and Your Needs First?</h4>
                  <p>
                    Plot shape, orientation, road width, soil and family size
                    decide the design and cost. A builder who quotes before
                    asking is guessing.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We ask for plot details, photos and a location pin first, then plan a site visit within the arrangements confirmed for Meerut.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">2. Do They Work From Proper Drawings?</h4>
                  <p>
                    Architectural, structural and services drawings reduce
                    arguments later. Ask who prepares them and whether you
                    approve them before work starts.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> As an architecture and construction company, we plan drawings and construction together, and you review them before work begins.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">3. Is the Quote Itemised?</h4>
                  <p>
                    A good quote separates excavation and foundation, structure,
                    masonry, plastering, flooring, doors and windows, plumbing,
                    electrical, paint, waterproofing and external work, with
                    quantities and specifications.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> Scope, materials, charges, stages and timeline are written down before work begins.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">4. Are Materials and Specifications Named?</h4>
                  <p>
                    Ask for steel grade, cement type, brick or block type, tile
                    brand, sanitary and electrical fittings, and paint system.
                    Ask what happens if a named product is unavailable.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> Materials are listed in the written proposal, and substitutions are discussed with you before they happen.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">5. Are Payments Linked to Stages?</h4>
                  <p>
                    Payment should follow completed work: for example, after
                    foundation, after each slab, after plastering, after
                    finishing and at handover. Be wary of a large upfront payment
                    and time-based demands.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> The payment schedule is agreed in writing at the start and linked to completed stages.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">6. Is There Real Site Supervision?</h4>
                  <p>
                    Quality depends on who is on site every day. Ask for the name
                    of the supervisor, how often a senior person visits and how
                    defects are fixed.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> The team supervises execution as agreed in your written scope, and we tell you who your point of contact is.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">7. Do They Handle Waterproofing and Services Properly?</h4>
                  <p>
                    Leaks, seepage and poor drainage are among the most common
                    complaints after a house is built. Terraces, bathrooms and
                    basements need planning, not patching.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> As a company that also handles waterproofing and repair, we plan moisture protection during construction, not after problems appear.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">8. Are Timeline and Delay Terms Clear?</h4>
                  <p>
                    Ask for a stage-wise schedule. Ask what happens if work is
                    delayed by the builder, and what happens if you change the
                    design midway.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> Stages and timeline are agreed in writing, and we explain what can affect them, such as weather, approvals and design changes.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">9. Are Approvals and Documents Explained?</h4>
                  <p>
                    Building plan approval and other local requirements apply to
                    most projects. Rules change, so confirm the current position
                    with the relevant authorities. A good builder explains what
                    is needed and plans accordingly.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We explain which approvals and documents are likely to apply, and plan the building with them in mind. Final requirements are confirmed with the relevant authorities.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">10. Can They Show Completed Work and Communicate Clearly?</h4>
                  <p>
                    Ask to see finished buildings and, if possible, speak to past
                    clients. Notice how the firm communicates: clear answers,
                    punctual replies and no pressure.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> Our website has a project gallery, and we are happy to discuss completed work when you contact us.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Red Flags: When to Walk Away
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>A rate per square foot quoted without seeing the plot or drawings</li>
                <li>Refusal to list materials, brands or specifications</li>
                <li>A large advance with no stage-wise payment schedule</li>
                <li>No written agreement, or a vague scope</li>
                <li>Promises of &quot;guaranteed lowest price&quot; or &quot;ready in record time&quot;</li>
                <li>Pressure to sign today because of a &quot;special offer&quot;</li>
                <li>No named supervisor, or no access for your inspection</li>
                <li>Vague answers about approvals and who is responsible</li>
                <li>Reluctance to show completed work or past clients</li>
                <li>Unusually low quotes that leave out waterproofing, finishing or external work</li>
              </ul>
              <p className="mt-3">
                If you notice two or more of these, get another opinion.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How to Compare Builder Quotes Properly
              </h3>
              <p className="mb-3">
                Two quotes can look very different because they include
                different things. Compare:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Scope:</strong> Grey structure, partial finishing or full turnkey?</li>
                <li><strong>Area basis:</strong> Built-up area, carpet area and how terraces, balconies and stairs are counted</li>
                <li><strong>Structure:</strong> Foundation type, steel and concrete specification</li>
                <li><strong>Finishing:</strong> Flooring, doors, windows, plumbing, electrical and paint</li>
                <li><strong>Waterproofing:</strong> Terrace, bathrooms and external walls</li>
                <li><strong>External work:</strong> Boundary wall, gate, parking and drainage</li>
                <li><strong>Design and approvals:</strong> Who prepares drawings and who handles approvals</li>
                <li><strong>Timeline:</strong> Start, stage dates and handover</li>
                <li><strong>Payment schedule:</strong> What is due and when</li>
                <li><strong>Exclusions:</strong> Lift, solar, interiors, landscaping, electricity and water connections</li>
              </ul>
              <p className="mt-3">
                The lowest quote is not always the lowest cost. A cheap build
                that leaks, cracks or needs redoing means paying twice.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Our Construction and Related Services
              </h3>
              <p className="mb-3">
                Share your project with the team to confirm scope and
                arrangements for Meerut.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Planning and feasibility:</strong> Understanding your plot, budget and needs</li>
                <li><strong>Architecture and design:</strong> Floor plans, elevations and working drawings</li>
                <li><strong>Building construction:</strong> Grey structure to full turnkey, as agreed</li>
                <li><strong>Building elevation:</strong> A front that suits your taste and neighbourhood</li>
                <li><strong>Interior design:</strong> Kitchens, wardrobes, ceilings and finishes</li>
                <li><strong>Building renovation and extension:</strong> Adding floors or upgrading an older building</li>
                <li><strong>Waterproofing and repair:</strong> Protecting the structure and fixing leaks and cracks</li>
                <li><strong>Commercial construction:</strong> Shops, offices, showrooms, clinics and similar buildings</li>
                <li><strong>Related services:</strong> Painter, plumber, electrician, carpenter, tile and marble and false ceiling through the same company</li>
              </ul>
              <p className="mt-3">
                Final scope for each project is discussed and confirmed with the
                MTBOSS team before work begins.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Construction Stages and the Quality Checks to Ask For
              </h3>
              <p className="mb-3">
                Knowing the stages helps you ask the right question at the right
                time.
              </p>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li><strong>Site preparation and layout.</strong> Marking, levelling and checking dimensions against the drawing before digging starts.</li>
                <li><strong>Foundation.</strong> Excavation depth, reinforcement placement and concrete quality. Ask to see the steel before concrete is poured, because it cannot be checked afterward.</li>
                <li><strong>Plinth and columns.</strong> Alignment, reinforcement and curing. Proper curing of concrete matters as much as the mix.</li>
                <li><strong>Slabs and beams.</strong> Shuttering, reinforcement, conduit and plumbing sleeves in place before casting. Changes after casting are costly.</li>
                <li><strong>Brickwork and masonry.</strong> Straight walls, proper joints and correct openings for doors and windows.</li>
                <li><strong>Plumbing and electrical rough-in.</strong> Pipes and conduits laid before plastering, with pressure tests where applicable.</li>
                <li><strong>Plastering.</strong> Even surface and proper curing to avoid cracks.</li>
                <li><strong>Waterproofing.</strong> Terrace, bathrooms and wet areas tested before finishes cover them.</li>
                <li><strong>Flooring, doors, windows and fittings.</strong> Alignment, finish quality and operation.</li>
                <li><strong>Painting and final finishing.</strong> Surface preparation, coats and touch-ups.</li>
                <li><strong>Snag check and handover.</strong> A walk-through to list and fix remaining issues before the final payment.</li>
              </ol>
              <p className="mt-3">
                A good builder welcomes your questions at each stage.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Your Site Visit Checklist
              </h3>
              <p className="mb-3">
                Visit a builder&apos;s running site before you decide. Look for:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Tidy and organised:</strong> Materials stacked neatly and waste cleared</li>
                <li><strong>Safe working conditions:</strong> Proper scaffolding and workers using basic safety gear</li>
                <li><strong>Supervision:</strong> Someone clearly in charge who can answer your questions</li>
                <li><strong>Workmanship:</strong> Straight lines, even plaster, clean joints</li>
                <li><strong>Curing:</strong> Concrete and plaster being kept damp as needed</li>
                <li><strong>Storage:</strong> Cement and steel protected from rain and moisture</li>
                <li><strong>Records:</strong> Drawings, material records and a progress record kept on site</li>
              </ul>
              <p className="mt-3">
                A messy, unsupervised site usually predicts a messy result.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Construction in Meerut: What to Think About
              </h3>
              <p className="mb-3">
                Meerut is a large city in western Uttar Pradesh, close to the
                Delhi–NCR region, with dense older neighbourhoods and newer
                developing colonies. Plot sizes, road widths and neighbouring
                buildings vary widely, so no standard plan fits every site.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Plot and access:</strong> Narrow lanes affect material delivery and sometimes cost</li>
                <li><strong>Neighbouring buildings:</strong> Shared walls and drainage need careful planning</li>
                <li><strong>Climate:</strong> Hot summers, winter fog and the monsoon affect curing, scheduling and waterproofing</li>
                <li><strong>Family needs:</strong> Joint families may need extra floors, separate entrances or future expansion</li>
                <li><strong>Soil and water table:</strong> Foundation design should respond to local ground conditions</li>
                <li><strong>Future growth:</strong> Plan columns and staircases so an extra floor can be added later</li>
              </ul>
              <p className="mt-3">
                A good builder turns these points into practical decisions.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Our Process: Simple and Transparent
              </h3>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li><strong>Step 1: Contact us.</strong> Call, WhatsApp or use the &quot;Get a Construction Quote&quot; option on our website.</li>
                <li><strong>Step 2: Share your details.</strong> Plot size, location, photos, budget range and timeline.</li>
                <li><strong>Step 3: Brief and site visit.</strong> We discuss your needs and study the plot within the arrangements confirmed for Meerut.</li>
                <li><strong>Step 4: Design and drawings.</strong> Floor plans and elevation for your review and feedback.</li>
                <li><strong>Step 5: Written proposal.</strong> Scope, specifications, charges, stages and timeline in writing.</li>
                <li><strong>Step 6: Approvals and documents.</strong> We explain what is needed; final requirements are confirmed with the relevant authorities.</li>
                <li><strong>Step 7: Construction.</strong> Stage-wise execution under supervision.</li>
                <li><strong>Step 8: Quality checks.</strong> Inspection at key stages, with you invited to see the work.</li>
                <li><strong>Step 9: Finishing and snag check.</strong> Final finishes and a walk-through to fix remaining issues.</li>
                <li><strong>Step 10: Handover and care.</strong> Final checks, documents and maintenance advice.</li>
              </ol>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Choose the Package That Fits Your Need
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">Package</th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">Best for</th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">What it covers</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Consultation and feasibility</td>
                      <td className="border border-gray-200 px-4 py-3">Owners still deciding on plot, size or budget</td>
                      <td className="border border-gray-200 px-4 py-3">Discussion, site study and recommendation</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Design only</td>
                      <td className="border border-gray-200 px-4 py-3">Owners who will build separately</td>
                      <td className="border border-gray-200 px-4 py-3">Plans, elevation and working drawings</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Grey structure</td>
                      <td className="border border-gray-200 px-4 py-3">Owners who want to control finishing</td>
                      <td className="border border-gray-200 px-4 py-3">Foundation, structure, masonry and plastering</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Structure with finishing</td>
                      <td className="border border-gray-200 px-4 py-3">Owners wanting a ready-to-use building</td>
                      <td className="border border-gray-200 px-4 py-3">Structure plus flooring, fittings and paint</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Full turnkey</td>
                      <td className="border border-gray-200 px-4 py-3">Owners who want one team to deliver</td>
                      <td className="border border-gray-200 px-4 py-3">Design, construction, finishing and handover</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Renovation and extension</td>
                      <td className="border border-gray-200 px-4 py-3">Existing buildings</td>
                      <td className="border border-gray-200 px-4 py-3">Adding floors, repairs and upgrades</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Waterproofing and repair</td>
                      <td className="border border-gray-200 px-4 py-3">Buildings with leaks or cracks</td>
                      <td className="border border-gray-200 px-4 py-3">Inspection and treatment of affected areas</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3">
                Not sure which package fits? Message your plot details on
                WhatsApp, and we will suggest the right one.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Know the Cost Before You Commit
              </h3>
              <p className="mb-3">The cost of construction depends on:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Built-up area and number of floors</li>
                <li>Scope: grey structure, partial finishing or full turnkey</li>
                <li>Quality of materials and finishes</li>
                <li>Foundation and soil conditions</li>
                <li>Design complexity and elevation</li>
                <li>Plumbing, electrical and waterproofing specifications</li>
                <li>Boundary wall, parking and external work</li>
                <li>Interiors, if included</li>
                <li>Timeline and site access</li>
                <li>Changes made after work begins</li>
              </ul>
              <p className="mt-3">
                An accurate figure needs your plot details, drawings and a
                written proposal. Be careful with rates quoted without seeing the
                plot, and with very low prices that skip waterproofing, finishing
                or external work. To start planning, use the free MTBOSS Budget
                Calculator at{" "}
                <a href="https://www.mtboss.in/calculator" className="text-blue-600 underline">
                  https://www.mtboss.in/calculator
                </a>
                .
              </p>
              <p className="mt-3">
                What we promise on pricing: scope, materials, charges, stages and
                timeline are written down before work begins.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Where Construction Budgets Go Wrong
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Starting before drawings are final</li>
                <li>Changing the design after slabs are cast</li>
                <li>Choosing the cheapest quote that leaves out half the work</li>
                <li>Not budgeting for finishing, fittings and external work</li>
                <li>Skipping waterproofing and paying for repairs later</li>
                <li>Ignoring approvals until work is underway</li>
                <li>Paying ahead of progress</li>
                <li>Unclear rules for extra work, so every change becomes a dispute</li>
              </ul>
              <p className="mt-3">
                A good builder also tells you how extra work will be priced and
                approved in writing before it happens.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What You Can Do to Prepare
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Plot documents, size and location pin</li>
                <li>A budget range, with some reserve for changes</li>
                <li>Number of floors and rooms you need</li>
                <li>A rough idea of finishes and style</li>
                <li>Reference photos of houses you like</li>
                <li>Plans for future expansion</li>
                <li>Your timeline</li>
                <li>Any quotes or drawings you already have</li>
              </ul>
              <p className="mt-3">
                You do not need everything. Share what you have, and we will
                guide you on the rest.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                When Is the Best Time to Call?
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Before buying a plot.</strong> A builder can tell you what the plot can support.</li>
                <li><strong>Before finalising the design.</strong> Early cost feedback prevents redesign.</li>
                <li><strong>Before the monsoon or peak season.</strong> Plan the schedule so key work is not caught in heavy rain.</li>
                <li><strong>When thinking of an extra floor.</strong> Structural checks should come first.</li>
                <li><strong>When you notice cracks or leaks.</strong> Early repair is simpler and cheaper.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Why Owners Consider MTBOSS for Construction
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Brief first, build second.</strong> We start with your plot, family and budget.</li>
                <li><strong>Design and construction together.</strong> Drawings and execution are coordinated by one team.</li>
                <li><strong>Written proposals.</strong> Scope, specifications, charges, stages and timeline stated clearly.</li>
                <li><strong>Stage-linked payments.</strong> Payments follow completed work.</li>
                <li><strong>Waterproofing built in.</strong> We plan moisture protection during construction.</li>
                <li><strong>Honest guidance.</strong> We tell you what is necessary, what is optional and what is not worth the cost.</li>
                <li><strong>Budget awareness.</strong> A free Budget Calculator and realistic discussions from day one.</li>
                <li><strong>Visible work.</strong> Our project gallery lets you see completed projects before you decide.</li>
                <li><strong>One point of contact.</strong> One team from first discussion to handover.</li>
                <li><strong>Local presence.</strong> Based on Kanth Road, Moradabad, serving Moradabad and Bareilly, with arrangements for Meerut clients confirmed on enquiry.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Mistakes People Make When Choosing a Builder
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Choosing only on the lowest rate per square foot</li>
                <li>Hiring without proper drawings</li>
                <li>Not asking for material specifications</li>
                <li>Paying a large advance with no stage-wise schedule</li>
                <li>Never visiting a running site</li>
                <li>Skipping waterproofing to save money</li>
                <li>Changing the design midway without written approval</li>
                <li>Ignoring approvals and documents</li>
                <li>Not getting scope, timeline and terms in writing</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Questions to Ask Before You Hire
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Can I visit one of your running sites and see a finished building?</li>
                <li>Who prepares the drawings, and do I approve them before work starts?</li>
                <li>What materials and brands will you use, and where are they written?</li>
                <li>How are payments linked to stages?</li>
                <li>Who supervises daily, and how often do senior people visit?</li>
                <li>How will you handle waterproofing?</li>
                <li>What is excluded from your quote?</li>
                <li>How are extra work and changes priced and approved?</li>
                <li>What happens if there is a delay or a defect after handover?</li>
                <li>Can I speak to past clients?</li>
              </ul>
              <p className="mt-3">
                MTBOSS is happy to answer all of these before you commit.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What to Send Us to Get Started Today
              </h3>
              <p className="mb-3">
                Send these on WhatsApp for the quickest response:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Plot location in Meerut, with a map pin</li>
                <li>Plot size, shape and documents if available</li>
                <li>Photos of the plot and the surrounding road</li>
                <li>Type of building: house, villa, shop, office, clinic or other</li>
                <li>Number of floors and rooms needed</li>
                <li>Your budget range</li>
                <li>Your timeline</li>
                <li>Reference photos of buildings you like</li>
                <li>Any drawings or quotes you already have</li>
              </ul>
              <p className="mt-3">
                Do not worry if you do not have everything. Share what you have,
                and we will guide you on the rest.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Contact MTBOSS: Builder for Meerut
              </h3>
              <p className="mb-3">
                Planning a new building or want a second opinion on a quote?
                Contact us now.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Phone:</strong> +91 94584 10866</li>
                <li>
                  <strong>WhatsApp:</strong>{" "}
                  <a href="https://wa.me/9458410866" className="text-blue-600 underline">
                    Chat with MTBOSS on WhatsApp
                  </a>
                </li>
                <li>
                  <strong>Email:</strong>{" "}
                  <a href="mailto:mtboss2016@gmail.com" className="text-blue-600 underline">
                    mtboss2016@gmail.com
                  </a>
                </li>
                <li>
                  <strong>Website:</strong>{" "}
                  <a href="https://www.mtboss.in" className="text-blue-600 underline">
                    www.mtboss.in
                  </a>
                </li>
                <li>
                  <strong>Service page:</strong>{" "}
                  <a href="https://www.mtboss.in/quick/architecture-interior" className="text-blue-600 underline">
                    https://www.mtboss.in/quick/architecture-interior
                  </a>
                </li>
                <li>
                  <strong>Building contractor service:</strong>{" "}
                  <a href="https://www.mtboss.in/quick/building-contractor" className="text-blue-600 underline">
                    https://www.mtboss.in/quick/building-contractor
                  </a>
                </li>
                <li>
                  <strong>Budget Calculator:</strong>{" "}
                  <a href="https://www.mtboss.in/calculator" className="text-blue-600 underline">
                    https://www.mtboss.in/calculator
                  </a>
                </li>
                <li>
                  <strong>Project Gallery:</strong>{" "}
                  <a href="https://www.mtboss.in/FeaturedProjects/ProjectGallery" className="text-blue-600 underline">
                    https://www.mtboss.in/FeaturedProjects/ProjectGallery
                  </a>
                </li>
                <li>
                  <strong>Office Address:</strong> Harthala, Kanth Road, Behind
                  KR Collection, near Domino&apos;s, Moradabad, Uttar Pradesh,
                  India
                </li>
                <li>
                  <strong>Free Quote:</strong> Use the &quot;Get a Construction
                  Quote&quot; option on the website, or contact the team
                  directly by phone or WhatsApp.
                </li>
              </ul>
              <p className="mt-3">
                If you want a builder in Meerut who studies your plot, puts
                everything in writing and welcomes your inspection, MTBOSS
                invites you to contact the team and judge us on the checklist
                above.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Frequently Asked Questions (FAQs)
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900">1. How do I choose the best builder in Meerut?</h4>
                  <p>
                    Look for a builder who asks about your plot and needs first,
                    works from proper drawings, gives an itemised quote, names
                    materials in writing, links payments to stages and welcomes
                    site inspection. Use the checklist on this page to compare
                    builders.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">2. Is MTBOSS the best builder in Meerut?</h4>
                  <p>
                    We would rather you judge us than take our word for it.
                    MTBOSS offers architecture, interior, elevation and
                    construction services, and we are happy to be measured
                    against the ten points above. Compare our proposal with
                    others and choose the one that fits your project.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">3. Does MTBOSS work in Meerut?</h4>
                  <p>
                    MTBOSS Construction Private Limited is based in Moradabad
                    and serves Moradabad and Bareilly. Clients in Meerut can
                    contact the team with plot details to confirm availability,
                    scope and arrangements.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">4. Does MTBOSS sell flats or plots?</h4>
                  <p>
                    No. We construct buildings on land you own, along with
                    design, interiors, renovation, waterproofing and repair.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">5. What is the difference between grey structure and turnkey construction?</h4>
                  <p>
                    Grey structure covers the structural shell and plastering.
                    Turnkey includes finishing and fittings so the building is
                    ready to use. We explain both and help you choose.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">6. How should I pay a builder?</h4>
                  <p>
                    Payments should be linked to completed stages and agreed in
                    writing at the start. Be cautious of large advances with no
                    schedule.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">7. What should a builder&apos;s quote include?</h4>
                  <p>
                    Scope, area basis, structure and material specifications,
                    finishing, waterproofing, external work, timeline, payment
                    schedule, exclusions and how extra work is handled.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">8. How much does construction cost?</h4>
                  <p>
                    It depends on area, floors, scope, materials, design and site
                    conditions. An accurate figure needs your plot details and a
                    written proposal. You can start with our free Budget
                    Calculator.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Enquiry Section */}
        <div className="w-full lg:w-[380px] px-4 sm:px-8 lg:px-6 py-12 order-2 lg:order-2">
          <div className="lg:sticky lg:top-24">
            <LandingEnquiry />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Content;