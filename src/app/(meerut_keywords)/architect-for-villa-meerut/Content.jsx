import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            Which Features Are Worth It, and What Will They Cost You to Keep?
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section>
              <p>
                A villa is where wishes meet budgets. Double-height living room,
                home theatre, lift, terrace garden, swimming pool, smart
                controls: every feature looks wonderful in a 3D view. What the
                picture does not show is the cost of building it, the structure
                it needs, the water and power it uses and the upkeep it demands
                every year after you move in.
              </p>
              <p className="mt-3">
                So this page does not hand out a title. It helps you decide what
                your villa should include, what it can skip and what each choice
                means for design, budget and maintenance. It also explains how a
                villa differs from a bungalow or duplex and what changes if your
                plot is inside a township. Use it with any architect in Meerut,
                including us. MTBOSS Construction Private Limited is an
                architect, interior designer and construction company serving
                Moradabad and Bareilly. Design, construction, waterproofing,
                repair and finishing can sit with one team, and we are glad to be
                measured against every point below.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Quick Answer: What Separates a Good Villa Architect From a Poor One
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">What to check</th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">A good architect</th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">A warning sign</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Brief</td>
                      <td className="border border-gray-200 px-4 py-3">Asks how you live, entertain and what you can maintain</td>
                      <td className="border border-gray-200 px-4 py-3">Opens with a catalogue of luxury features</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Plot rules</td>
                      <td className="border border-gray-200 px-4 py-3">Checks authority and society rules before designing</td>
                      <td className="border border-gray-200 px-4 py-3">Draws first, discovers limits later</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Features</td>
                      <td className="border border-gray-200 px-4 py-3">Explains cost and upkeep of each feature</td>
                      <td className="border border-gray-200 px-4 py-3">Adds every feature to impress</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Structure</td>
                      <td className="border border-gray-200 px-4 py-3">Plans spans, double heights and lifts with a structural designer</td>
                      <td className="border border-gray-200 px-4 py-3">Leaves structure &quot;for the engineer&quot;</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Services</td>
                      <td className="border border-gray-200 px-4 py-3">Plans water, power, drainage and ventilation early</td>
                      <td className="border border-gray-200 px-4 py-3">Adds them after the walls are up</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Budget</td>
                      <td className="border border-gray-200 px-4 py-3">Shows where money goes and offers phasing</td>
                      <td className="border border-gray-200 px-4 py-3">Designs far above your means</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Written scope</td>
                      <td className="border border-gray-200 px-4 py-3">Lists drawings, stages, fees and timeline</td>
                      <td className="border border-gray-200 px-4 py-3">Verbal promises only</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Site support</td>
                      <td className="border border-gray-200 px-4 py-3">Stays available during construction</td>
                      <td className="border border-gray-200 px-4 py-3">Disappears after handing over files</td>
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
                Many firms call themselves the best villa architect. We would
                rather you judge us on evidence. The right architect for your
                villa is one who:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Listens to how your family lives before drawing</li>
                <li>Tells you honestly which features suit your budget and which do not</li>
                <li>Puts scope, fees and timeline in writing</li>
                <li>Plans for light, air, privacy and upkeep, not only looks</li>
                <li>Explains the long-term cost of every major choice</li>
                <li>Stays reachable through construction</li>
              </ul>
              <p className="mt-3">
                If MTBOSS meets these points for your plot, we would be glad to
                work with you. If another firm meets them better, choose them.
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
                Villa, Bungalow or Duplex: What Is the Difference?
              </h3>
              <p className="mb-3">
                These words are used loosely, so agree on meaning before you
                brief anyone.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Villa:</strong> Usually an independent house with its own entrance, private outdoor space and a more premium finish level. The word often suggests a planned, design-led home, sometimes on a plot in a gated community.</li>
                <li><strong>Bungalow:</strong> Traditionally a larger independent house on a generous plot, often one or two floors with substantial grounds.</li>
                <li><strong>Duplex:</strong> A home spread over two floors, which can be a unit within a building or a compact independent house.</li>
              </ul>
              <p className="mt-3">
                In practice, the labels overlap. What matters is your plot size,
                your family&apos;s needs and your budget. A good architect designs
                for those, not for the label. If you want zoning and outdoor
                planning for a large plot, our bungalow approach applies. If your
                priority is deciding premium features and managing their cost,
                this page is for you.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Own Plot or Township Plot: Check the Rules First
              </h3>
              <p className="mb-3">
                Many villas in and around Meerut are planned on plots inside
                developments or colonies, while others stand on private plots.
                The rules differ.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>On your own plot.</strong> Local authority rules for setbacks, height, coverage and approvals apply. Neighbouring buildings and road width shape the design.</li>
                <li><strong>On a township or society plot.</strong> You may also face design guidelines from the developer or society: permitted height, façade rules, boundary wall style, parking norms, drainage connections and completion timelines. Some require plan approval from the society before you apply to the authority.</li>
              </ul>
              <p className="mt-3">Before you finalise any design:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Get the plot documents and any design guidelines in writing</li>
                <li>Ask which approvals are required and in what order</li>
                <li>Confirm setbacks, height and coverage with the relevant authority and society</li>
                <li>Check service connections: water, sewer, power and drainage</li>
              </ul>
              <p className="mt-3">
                Rules change, so always confirm the current position with the
                relevant authorities and your society. A responsible architect
                studies these first and does not promise area or height the rules
                may not allow.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The Feature Decision Guide
              </h3>
              <p className="mb-3">
                This is the heart of villa planning. For each feature, ask: do we
                use it enough, can we afford to keep it and does the plot support
                it?
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">Feature</th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">Worth it when</th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">Watch out for</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Double-height living or foyer</td>
                      <td className="border border-gray-200 px-4 py-3">You love an open, airy hall and have a generous plot</td>
                      <td className="border border-gray-200 px-4 py-3">Higher cooling cost, heavier structure, waterproofing and glass cleaning</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Lift</td>
                      <td className="border border-gray-200 px-4 py-3">Elders live with you, or you have three floors</td>
                      <td className="border border-gray-200 px-4 py-3">Shaft position must be planned early; ongoing maintenance and power backup</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Swimming pool</td>
                      <td className="border border-gray-200 px-4 py-3">You have ample outdoor space and will use it regularly</td>
                      <td className="border border-gray-200 px-4 py-3">Water, filtration, cleaning, safety and structural waterproofing; specialist design needed</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Home theatre or media room</td>
                      <td className="border border-gray-200 px-4 py-3">You use it often and can soundproof it</td>
                      <td className="border border-gray-200 px-4 py-3">Acoustics, ventilation and wiring need planning</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Basement</td>
                      <td className="border border-gray-200 px-4 py-3">The plot suits it and you need real extra space</td>
                      <td className="border border-gray-200 px-4 py-3">Waterproofing, drainage and approval limits; ask honestly if it is necessary</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Terrace garden or deck</td>
                      <td className="border border-gray-200 px-4 py-3">You will use the terrace year-round</td>
                      <td className="border border-gray-200 px-4 py-3">Load, waterproofing, drainage and plant care</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Home office or study</td>
                      <td className="border border-gray-200 px-4 py-3">Someone works from home regularly</td>
                      <td className="border border-gray-200 px-4 py-3">Separate access, quiet and good internet routing</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Guest suite with own entrance</td>
                      <td className="border border-gray-200 px-4 py-3">You host often or have visiting family</td>
                      <td className="border border-gray-200 px-4 py-3">Extra area and plumbing cost</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Solar panels</td>
                      <td className="border border-gray-200 px-4 py-3">You want lower power bills over time</td>
                      <td className="border border-gray-200 px-4 py-3">Roof space, orientation and cable routes planned early</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Smart home controls</td>
                      <td className="border border-gray-200 px-4 py-3">You value convenience and will use them</td>
                      <td className="border border-gray-200 px-4 py-3">Conduits and wiring must be planned before plastering; choose systems with local service</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Large glass façade</td>
                      <td className="border border-gray-200 px-4 py-3">You want views and daylight</td>
                      <td className="border border-gray-200 px-4 py-3">Heat gain in Meerut summers, privacy and cost; shading and glass type matter</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Landscaped garden</td>
                      <td className="border border-gray-200 px-4 py-3">You enjoy gardening and have time or help</td>
                      <td className="border border-gray-200 px-4 py-3">Water, labour and seasonal upkeep</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3">
                You do not need every feature. A villa with five well-chosen
                features and good basics usually feels better than one with
                fifteen features and poor ventilation.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What a Villa Costs to Keep, Not Only to Build
              </h3>
              <p className="mb-3">
                Owners often budget the construction and forget the running cost.
                Ask your architect to talk about both.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Cooling and heating:</strong> Large glass areas, double heights and big rooms raise power use.</li>
                <li><strong>Water:</strong> Gardens, pools and large bathrooms increase demand and tank capacity.</li>
                <li><strong>Cleaning and care:</strong> Façade cladding, high windows, large terraces and polished stone need regular attention.</li>
                <li><strong>Repairs:</strong> Waterproofing, paint, joinery and fittings all age. Quality at the start reduces repair frequency.</li>
                <li><strong>Staff and services:</strong> Gardeners, pool cleaners, lift servicing and security add monthly costs.</li>
                <li><strong>Insurance and utilities:</strong> Larger properties cost more to run.</li>
              </ul>
              <p className="mt-3">
                A sensible approach is to decide your yearly upkeep comfort level
                and design within it. A good architect will say, &quot;This
                feature is lovely, but here is what it will cost you every
                year.&quot;
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Your Family Brief: What to Tell Your Architect
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Who lives here now, and who may live here in ten years?</li>
                <li>How do you entertain? Occasional dinners, festival gatherings or large events need different spaces.</li>
                <li><strong>Elders&apos; needs:</strong> Ground-floor rooms, non-slip floors, easy access and a lift provision</li>
                <li><strong>Staff and vehicles:</strong> Rooms for staff, parking for how many cars and gate arrangements</li>
                <li><strong>Work from home and hobbies:</strong> Study, gym, music room or workshop</li>
                <li><strong>Outdoor life:</strong> Lawn, seating, pool, kitchen garden or none</li>
                <li><strong>Style and finishes:</strong> Show reference photos of what you like and dislike</li>
                <li><strong>Preferences:</strong> Vastu or other traditions</li>
                <li><strong>Budget and timeline:</strong> An honest range, with a reserve for changes and finishing</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The 10-Point Checklist for Choosing an Architect for Villa in Meerut
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900">1. Do They Ask About Your Lifestyle Before Choosing Features?</h4>
                  <p>A feature list should come from how you live, not from a brochure.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We start with your family brief and budget, before any drawing begins.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">2. Do They Check Plot and Society Rules First?</h4>
                  <p>
                    Setbacks, height, coverage and society guidelines shape what
                    is possible.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We ask for plot documents and any guidelines first, and explain what is likely to apply. Final requirements are confirmed with the relevant authorities.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">3. Do They Study the Plot Itself?</h4>
                  <p>
                    Size, shape, orientation, road side, slope, trees, drainage
                    and neighbours all matter.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We ask for plot details, photos and a location pin first, then plan a site visit within the arrangements confirmed for Meerut.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">4. Do They Explain the Cost and Upkeep of Each Feature?</h4>
                  <p>A good architect helps you spend where it matters.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We discuss build cost and likely upkeep for each major feature and help you choose or phase them. You can try our free Budget Calculator at{" "}
                    <a href="https://www.mtboss.in/calculator" className="text-blue-600 underline">
                      https://www.mtboss.in/calculator
                    </a>
                    .
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">5. Do They Plan Light, Air and Privacy Before the Façade?</h4>
                  <p>
                    A villa that looks grand but needs lights and fans all day
                    is badly planned.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We plan daylight, cross-ventilation and privacy first, then the elevation.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">6. Do They Show Options and Walk You Through Them?</h4>
                  <p>Seeing more than one idea helps you decide with confidence.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We share layout ideas for your feedback, review the plan room by room and agree revision rounds in writing.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">7. Do They Coordinate Structure and Services Early?</h4>
                  <p>
                    Double heights, large spans, lifts, pools and heavy
                    electrical loads need specialist coordination.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We explain who prepares structural and services drawings, and you see that in writing before work begins. For pools or lifts, we tell you honestly if a specialist should be involved.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">8. Do They Explain Approvals Honestly?</h4>
                  <p>
                    Building plan approval and other local requirements apply to
                    most projects.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We explain which approvals and documents are likely to apply and plan the layout with them in mind.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">9. Is the Scope in Writing, and Do They Stay Involved on Site?</h4>
                  <p>
                    Written scope prevents disputes, and site involvement
                    protects the design.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> Scope, stages, deliverables, fees and timeline are written down before work begins, and as an architecture and construction company we can stay with the project through execution, as agreed.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">10. Can They Show Completed Work and Communicate Clearly?</h4>
                  <p>Ask for completed homes and notice how the firm communicates.</p>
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
                <li>A design or fee promised without seeing the plot</li>
                <li>The same villa plan offered to every client</li>
                <li>Promises of &quot;guaranteed approval&quot; or &quot;maximum area for sure&quot;</li>
                <li>Only a 3D image offered as the &quot;full design&quot;</li>
                <li>Every luxury feature added with no talk of cost or upkeep</li>
                <li>No thought for drainage, parking or services</li>
                <li>No written scope, stages or timeline</li>
                <li>Pressure to sign today for a &quot;special offer&quot;</li>
                <li>No clear answer on who prepares structural drawings</li>
                <li>Silence once the drawings are handed over</li>
              </ul>
              <p className="mt-3">
                If you notice two or more of these, get another opinion.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Designing for Meerut&apos;s Climate
              </h3>
              <p className="mb-3">
                Meerut has hot summers, a monsoon, cool winters and winter fog.
                A villa that works with this climate is more comfortable and
                cheaper to run.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Orientation and shading:</strong> Shade the sides facing strong afternoon sun, and position living areas to suit your plot.</li>
                <li><strong>Cross-ventilation:</strong> Rooms with openings on two sides keep air moving.</li>
                <li><strong>Verandahs, sunshades and deep sills:</strong> Reduce heat gain and protect walls from rain.</li>
                <li><strong>Glass:</strong> Large glass façades look striking but heat the house, so choose glass type and shading carefully.</li>
                <li><strong>Roofs and terraces:</strong> Slope, drainage and waterproofing must be planned for every terrace and balcony.</li>
                <li><strong>Materials:</strong> Choose finishes that handle dust, heat and rain with limited upkeep.</li>
                <li><strong>Kitchen and bathroom ventilation:</strong> Real openings or exhaust positions, not just a drawn window.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Choosing a Villa Elevation Style
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Contemporary:</strong> Clean lines, large openings and mixed materials. Needs shading and good detailing.</li>
                <li><strong>Classic:</strong> Columns, mouldings and traditional details. Needs careful proportion and upkeep.</li>
                <li><strong>Indo-modern:</strong> Traditional elements with simple lines. Popular because it feels familiar and fresh together.</li>
                <li><strong>Minimal luxe:</strong> Quiet palette, premium materials and few but well-placed features.</li>
              </ul>
              <p className="mt-3">
                Ask about the maintenance of every material, how it handles dust
                and rain and how it will look after a few years.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How to Compare Villa Architect Proposals Properly
              </h3>
              <p className="mb-3">
                Two proposals can look very different because they include
                different things. Compare:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Drawings included:</strong> Concept, floor plans, elevations, approval, working, structural, services</li>
                <li><strong>Feature coordination:</strong> Lift, pool, home theatre, solar, smart systems</li>
                <li><strong>Landscape and outdoor scope:</strong> Included or separate</li>
                <li><strong>Options and revisions:</strong> How many layout ideas and rounds of changes</li>
                <li><strong>Approval and society support:</strong> What help is offered</li>
                <li><strong>Site visits:</strong> How many, and at which stages</li>
                <li><strong>Construction involvement:</strong> Design only, or supervision as well</li>
                <li><strong>Interior and elevation scope:</strong> Included or separate</li>
                <li><strong>Timeline, fees and payment schedule:</strong> What is due and when</li>
                <li><strong>Exclusions:</strong> What is not covered</li>
              </ul>
              <p className="mt-3">
                The lowest fee is not always the lowest cost. A weak design costs
                far more in rework, wasted area and delays than any saving on
                fees.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Our Villa Architecture and Related Services
              </h3>
              <p className="mb-3">
                Share your project with the team to confirm scope and
                arrangements for Meerut.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Concept and feasibility:</strong> Understanding your plot, family, features and budget</li>
                <li><strong>Villa planning:</strong> Floor plans, zoning, parking, entrance and outdoor layout</li>
                <li><strong>Building elevation:</strong> A front that suits your taste and neighbourhood</li>
                <li><strong>Drawings:</strong> Approval, working and services drawings</li>
                <li><strong>Interior design:</strong> Kitchen, wardrobes, ceilings, lighting and finishes planned with the building</li>
                <li><strong>Construction:</strong> Building contractor services, from grey structure to full turnkey, as agreed</li>
                <li><strong>Boundary wall, gate and external work:</strong> Compound, paving and parking</li>
                <li><strong>Extension and renovation:</strong> Adding floors or wings and updating older villas</li>
                <li><strong>Waterproofing and repair:</strong> Protecting the structure and fixing leaks and cracks</li>
                <li><strong>Related services:</strong> Painter, plumber, electrician, carpenter, tile and marble and false ceiling through the same company</li>
              </ul>
              <p className="mt-3">
                Final scope for each project is discussed and confirmed with the
                MTBOSS team before work begins.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Villa Planning in Meerut: What to Think About
              </h3>
              <p className="mb-3">
                Meerut is a large city in western Uttar Pradesh, close to the
                Delhi–NCR region, with older neighbourhoods and newer residential
                colonies. Plot sizes, road widths and neighbouring buildings vary
                widely.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Joint and extended families:</strong> Plan separate floors or suites so generations can live together comfortably</li>
                <li><strong>Festivals and weddings:</strong> Entrance, lawn and living areas should handle large gatherings</li>
                <li><strong>Parking:</strong> Plan for more vehicles than you own today</li>
                <li><strong>Terrace use:</strong> Many families use terraces for gatherings, so plan access, railings and waterproofing</li>
                <li><strong>Dust and upkeep:</strong> Choose surfaces that are easy to clean</li>
                <li><strong>Future floors:</strong> Plan columns, staircase and services for later additions</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Our Process: Simple and Transparent
              </h3>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li><strong>Step 1: Contact us.</strong> Call, WhatsApp or use the &quot;Get a Construction Quote&quot; option on our website.</li>
                <li><strong>Step 2: Share your details.</strong> Plot size, location, photos, budget range and timeline.</li>
                <li><strong>Step 3: Brief and site visit.</strong> We discuss how you live and study the plot within the arrangements confirmed for Meerut.</li>
                <li><strong>Step 4: Feature and budget discussion.</strong> We go through must-haves, nice-to-haves and upkeep.</li>
                <li><strong>Step 5: Written proposal.</strong> Scope, drawings, stages, fees and timeline in writing.</li>
                <li><strong>Step 6: Concept layouts.</strong> Plan options for your review and feedback.</li>
                <li><strong>Step 7: Development and review.</strong> Final plan and elevation, reviewed with you room by room.</li>
                <li><strong>Step 8: Approval and working drawings.</strong> Prepared in the required format; final requirements are confirmed with the relevant authorities.</li>
                <li><strong>Step 9: Execution support.</strong> Construction through our building contractor services, or coordination with your chosen contractor, as agreed.</li>
                <li><strong>Step 10: Handover and care.</strong> Final checks and maintenance advice.</li>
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
                      <td className="border border-gray-200 px-4 py-3">Owners still deciding on plot, features or budget</td>
                      <td className="border border-gray-200 px-4 py-3">Discussion, site study and recommendation</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Villa plan and elevation</td>
                      <td className="border border-gray-200 px-4 py-3">Owners ready to start planning</td>
                      <td className="border border-gray-200 px-4 py-3">Concept, floor plans and elevation</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Full drawing package</td>
                      <td className="border border-gray-200 px-4 py-3">Owners who want to build from complete drawings</td>
                      <td className="border border-gray-200 px-4 py-3">Plans, approval, working and services drawings</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Design with interiors</td>
                      <td className="border border-gray-200 px-4 py-3">Owners who want a complete look</td>
                      <td className="border border-gray-200 px-4 py-3">Architecture plus kitchen, wardrobes and ceilings</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Design and build</td>
                      <td className="border border-gray-200 px-4 py-3">Owners who want one team to deliver</td>
                      <td className="border border-gray-200 px-4 py-3">Design, construction and finishing under one roof</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Extension and renovation</td>
                      <td className="border border-gray-200 px-4 py-3">Existing villas</td>
                      <td className="border border-gray-200 px-4 py-3">Adding floors, layout changes and upgrades</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Waterproofing and repair</td>
                      <td className="border border-gray-200 px-4 py-3">Villas with leaks or cracks</td>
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
              <p className="mb-3">
                The cost of villa design and construction depends on:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Plot size and built-up area</li>
                <li>Number of floors and wings</li>
                <li>Design complexity and elevation</li>
                <li>Feature list: double height, lift, pool, solar, smart systems</li>
                <li>Quality of materials and finishes</li>
                <li>Scope of drawings and services</li>
                <li>Landscape, boundary wall, gate and parking</li>
                <li>Interiors, if included</li>
                <li>Structural and soil conditions</li>
                <li>Timeline and site conditions</li>
              </ul>
              <p className="mt-3">
                An accurate figure needs your plot details, a feature list and a
                written proposal. Be careful with fees quoted without seeing the
                plot and with very low prices that skip drawings, outdoor work or
                site visits. To begin planning, use the free MTBOSS Budget
                Calculator at{" "}
                <a href="https://www.mtboss.in/calculator" className="text-blue-600 underline">
                  https://www.mtboss.in/calculator
                </a>
                .
              </p>
              <p className="mt-3">
                What we promise on pricing: scope, stages, fees and timeline are
                written down before work begins.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Where Villa Budgets Go Wrong
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Adding features one by one without a total budget</li>
                <li>Forgetting outdoor work, gate, boundary and landscape</li>
                <li>Choosing finishes by looks and ignoring upkeep</li>
                <li>Complex shapes and double heights that raise structural cost</li>
                <li>Changing the plan after the slab is cast</li>
                <li>Skipping waterproofing and paying for repairs later</li>
                <li>Starting construction before drawings are final</li>
                <li>No reserve for changes</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What You Can Do to Prepare
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Plot documents, size and location pin, plus any society guidelines</li>
                <li>A budget range, with some reserve</li>
                <li>A ranked list of features: must-have, nice-to-have, skip</li>
                <li>Details of family members, including elders and children</li>
                <li>Needs for guests, staff and vehicles</li>
                <li>Your Vastu or other preferences, if any</li>
                <li>Reference photos of villas you like and dislike</li>
                <li>Plans for future expansion and your timeline</li>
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
                <li><strong>Before buying a plot.</strong> An architect can tell you what the plot and its rules can support.</li>
                <li><strong>Before finalising your feature list.</strong> Early advice shapes realistic expectations.</li>
                <li><strong>Before any construction starts.</strong> Design first, build second.</li>
                <li><strong>Before the monsoon.</strong> Plan the schedule so key work is not caught in heavy rain.</li>
                <li><strong>When thinking of a lift or extra floor.</strong> Structural provision should come first.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Why Owners Consider MTBOSS for Villa Projects
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Lifestyle first, features second.</strong> We start with how you live and what you can maintain.</li>
                <li><strong>Cost and upkeep explained.</strong> We discuss the long-term cost of major features.</li>
                <li><strong>Design and construction together.</strong> Drawings and execution are coordinated by one team.</li>
                <li><strong>Written proposals.</strong> Scope, stages, fees and timeline stated clearly.</li>
                <li><strong>Honest guidance.</strong> We tell you what is necessary, what is optional and what is not worth the cost.</li>
                <li><strong>Budget awareness.</strong> A free Budget Calculator and realistic discussions from day one.</li>
                <li><strong>Waterproofing built in.</strong> We plan moisture protection during design and construction.</li>
                <li><strong>Visible work.</strong> Our project gallery lets you see completed projects before you decide.</li>
                <li><strong>Local presence.</strong> Based on Kanth Road, Moradabad, serving Moradabad and Bareilly, with arrangements for Meerut clients confirmed on enquiry.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Mistakes People Make When Choosing an Architect for Villa
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Choosing only on the lowest fee</li>
                <li>Judging only by 3D images</li>
                <li>Adding luxury features without checking cost and upkeep</li>
                <li>Not checking plot and society rules first</li>
                <li>Not sharing the family brief or budget</li>
                <li>Ignoring light, ventilation and heat gain from glass</li>
                <li>Not planning for a lift or future floor</li>
                <li>Starting construction before drawings are final</li>
                <li>Not getting scope, fees and timeline in writing</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Questions to Ask Before You Hire
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Will you visit my plot before designing?</li>
                <li>Have you planned villas or large homes, and can I see them?</li>
                <li>How will you check plot and society rules?</li>
                <li>What will each major feature cost to build and to maintain?</li>
                <li>Which drawings will I receive, and at which stages?</li>
                <li>Who prepares the structural and services drawings?</li>
                <li>What help will you give with approvals, and what is excluded?</li>
                <li>Can the villa be built in phases?</li>
                <li>Will you stay involved during construction?</li>
                <li>What are your fees, payment stages and exclusions?</li>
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
                <li>Plot size and shape, and documents if available</li>
                <li>Society or township guidelines, if any</li>
                <li>Photos of the plot and the surrounding road</li>
                <li>Number of floors and rooms needed</li>
                <li>Your feature wish list and budget range</li>
                <li>Family details, guests, staff and vehicle needs</li>
                <li>Reference photos of villas you like</li>
                <li>Any drawings or quotes you already have</li>
              </ul>
              <p className="mt-3">
                Do not worry if you do not have everything. Share what you have,
                and we will guide you on the rest.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Contact MTBOSS: Architect for Villa in Meerut
              </h3>
              <p className="mb-3">
                Planning a new villa, an extension or a renovation, or want a
                second opinion on a plan or quote? Contact us now.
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
                If you want an architect for your villa in Meerut who explains
                the cost of every feature and puts everything in writing, MTBOSS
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
                  <h4 className="font-semibold text-gray-900">1. How do I choose an architect for a villa in Meerut?</h4>
                  <p>
                    Look for an architect who asks about your lifestyle first,
                    checks plot and society rules, explains the cost and upkeep
                    of features, coordinates structure and services and gives a
                    written scope. Use the checklist on this page to compare
                    firms.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">2. Is MTBOSS the best architect for villas in Meerut?</h4>
                  <p>
                    We would rather you judge us than take our word for it.
                    MTBOSS offers architecture, interior, elevation and
                    construction services, and we are happy to be measured
                    against the ten points above. Compare our proposal with
                    others and choose the one that fits your plot.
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
                  <h4 className="font-semibold text-gray-900">4. What is the difference between a villa and a bungalow?</h4>
                  <p>
                    The terms overlap. A villa often suggests a design-led
                    independent home with premium finishes, while a bungalow
                    suggests a larger house on a generous plot. We design for
                    your plot and needs, not the label.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">5. Which villa features are worth including?</h4>
                  <p>
                    It depends on your lifestyle, plot and budget. Double
                    heights, lifts, pools and large glass façades each carry
                    build and upkeep costs, so we help you choose and phase them.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">6. Can I add a lift later?</h4>
                  <p>
                    Often yes, if the shaft position and structure are planned
                    from the start. Tell us early, even if you will install it
                    later.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">7. Do you handle society or township design guidelines?</h4>
                  <p>
                    We study the guidelines you share and plan within them.
                    Final requirements are confirmed with the society and
                    relevant authorities.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">8. Can MTBOSS handle design and construction together?</h4>
                  <p>
                    Yes. We offer architecture, interior, building elevation and
                    building contractor services, so one team can take your
                    villa from concept to completion, as agreed in your written
                    scope.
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