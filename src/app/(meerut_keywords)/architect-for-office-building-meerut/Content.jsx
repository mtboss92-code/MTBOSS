import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            How to Plan a Building That Works Every Working Day
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section>
              <p>
                An office building is used by the same people, in the same rooms,
                for years. That makes small planning errors very visible: a lift
                that is always crowded at 10 a.m., a floor plate where no one can
                arrange desks sensibly, a washroom stack that sits in the middle
                of the best light or a power system that cannot carry the
                air-conditioning load. These are decided on the drawing table,
                long before the first column is cast.
              </p>
              <p className="mt-3">
                So this page does not hand out a title. It explains how an office
                building is planned, what to decide before meeting an architect,
                how floor plates, cores, parking and services fit together and
                what to check in any proposal. Use it with any architect in
                Meerut, including us. MTBOSS Construction Private Limited is an
                architect, interior designer and construction company serving
                Moradabad and Bareilly. Design, construction, interiors,
                waterproofing, repair and finishing can sit with one team, and we
                are glad to be measured against every point below.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Quick Answer: What Separates a Good Office Building Architect From a Poor One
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
                      <td className="border border-gray-200 px-4 py-3">Asks who will use the building, how many people and how it will earn or serve</td>
                      <td className="border border-gray-200 px-4 py-3">Starts with a glass façade</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Site study</td>
                      <td className="border border-gray-200 px-4 py-3">Studies road, access, orientation and neighbours</td>
                      <td className="border border-gray-200 px-4 py-3">Designs from a map only</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Floor plate</td>
                      <td className="border border-gray-200 px-4 py-3">Plans flexible, usable floors with a sensible column grid</td>
                      <td className="border border-gray-200 px-4 py-3">Draws odd shapes that waste area</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Core</td>
                      <td className="border border-gray-200 px-4 py-3">Plans lifts, stairs and washrooms together</td>
                      <td className="border border-gray-200 px-4 py-3">Places them wherever space is left</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Services</td>
                      <td className="border border-gray-200 px-4 py-3">Plans power, AC, water and drainage early</td>
                      <td className="border border-gray-200 px-4 py-3">Adds them after the structure</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Parking and access</td>
                      <td className="border border-gray-200 px-4 py-3">Plans vehicles, visitors and deliveries</td>
                      <td className="border border-gray-200 px-4 py-3">Ignores parking until later</td>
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
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                An Honest Word About &quot;Best&quot;
              </h3>
              <p className="mb-3">
                Many firms call themselves the best office architect. We would
                rather you judge us on evidence. The right architect for your
                office building is one who:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Understands how your building will be used and occupied</li>
                <li>Explains the design in plain language</li>
                <li>Puts scope, fees and timeline in writing</li>
                <li>Plans for comfort, safety, services and upkeep</li>
                <li>Respects your budget and your timeline</li>
                <li>Stays accountable through construction</li>
              </ul>
              <p className="mt-3">
                If MTBOSS meets these points for your project, we would be glad
                to work with you. If another firm meets them better, choose them.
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
                First Decide: Owner-Use, Rent-Out or Mixed?
              </h3>
              <p className="mb-3">
                The right design depends on who will occupy the building.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Owner-use:</strong> Planned around your own teams, meeting rooms, reception and growth. You can tailor the layout closely.</li>
                <li><strong>Multi-tenant (rent-out):</strong> Planned for flexibility. Neutral floors, separate entries to suites, individual metering, shared lifts and washrooms and a presentable lobby.</li>
                <li><strong>Mixed:</strong> You occupy one or two floors and rent others. Needs separate access, shared services and clear separation between your area and tenants.</li>
                <li><strong>Single-tenant lease:</strong> Built to a tenant&apos;s needs. Ask early about their requirements.</li>
              </ul>
              <p className="mt-3">
                Tell your architect which model you intend. Changing from
                owner-use to rent-out after construction usually means expensive
                changes.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Floor Plate and Column Grid: The Hidden Backbone
              </h3>
              <p className="mb-3">
                The shape of each floor and the spacing of columns decide how
                usable the building is.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Regular shapes are efficient.</strong> Rectangles and near-rectangles let you place desks, cabins and meeting rooms easily.</li>
                <li><strong>Column spacing matters.</strong> Too close, and columns get in the way of desks and parking. Too far, and beams become deep and costly.</li>
                <li><strong>Clear depth from window.</strong> Deep floors leave the centre dark, which means more artificial light and a less pleasant workplace.</li>
                <li><strong>Floor height.</strong> Enough height for ceilings, AC ducts and lighting without feeling cramped.</li>
                <li><strong>Flexibility.</strong> Floors that can be divided into one, two or several units as needs change.</li>
                <li><strong>Efficiency.</strong> A higher share of usable area compared with the built-up area means more value from the same plot.</li>
              </ul>
              <p className="mt-3">
                Ask your architect to show a typical floor with desks and cabins
                drawn to scale. It tells you much more than an empty plan.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The Core: Lifts, Stairs and Washrooms
              </h3>
              <p className="mb-3">
                The core is the cluster of vertical circulation and shared
                facilities. A badly planned core hurts every floor.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Lifts:</strong> Number, size and position matter for waiting time and for carrying goods. Ask whether a service lift is needed.</li>
                <li><strong>Staircases:</strong> Positioned for easy access and for emergency use, in line with the requirements of the authorities.</li>
                <li><strong>Washrooms:</strong> Stacked one above another to save plumbing, with proper ventilation and easy access from each floor.</li>
                <li><strong>Shafts and ducts:</strong> Space for pipes, cables and AC services.</li>
                <li><strong>Pantry and utility:</strong> Small but useful spaces on each floor, if planned.</li>
                <li><strong>Accessibility:</strong> Entry and circulation that elders and people with mobility needs can use.</li>
              </ul>
              <p className="mt-3">
                Moving a core after construction begins is rarely practical. Plan
                it with care at the start.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Services: Power, Cooling, Water and Connectivity
              </h3>
              <p className="mb-3">
                Offices use more power and cooling per square foot than homes.
                Ask your architect how each is handled.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Electrical load:</strong> Lighting, computers, AC and equipment add up. Plan panels, meters and cable routes early.</li>
                <li><strong>Backup power:</strong> Space and routing for a generator or other backup, and noise and exhaust control.</li>
                <li><strong>Air conditioning:</strong> Choose between split units, VRF or central systems, and plan outdoor unit space, drainage and ducts.</li>
                <li><strong>Water and drainage:</strong> Tanks, pumps, rainwater drainage and wastewater lines.</li>
                <li><strong>Fire safety:</strong> Exits, staircases and provisions required by the authorities for your building size and use.</li>
                <li><strong>Data and security:</strong> Conduits for network cabling, cameras, access control and intercoms.</li>
                <li><strong>Waterproofing:</strong> Terraces, washrooms, basements and external walls.</li>
              </ul>
              <p className="mt-3">
                Retrofitting services costs far more than planning them.
                Specialist services design is coordinated with the relevant
                professionals, and we explain who prepares and checks it in
                writing before work begins.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Parking, Entry and Visitor Flow
              </h3>
              <p className="mb-3">
                Offices fill up and empty out at the same times each day. Plan for
                peaks.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Parking count and layout:</strong> More vehicles than you expect, with clear entry, exit and turning space.</li>
                <li><strong>Two-wheelers and cars:</strong> Separate areas where possible, so they do not block one another.</li>
                <li><strong>Visitors:</strong> A clear reception, waiting area and path that does not mix with staff areas.</li>
                <li><strong>Deliveries:</strong> A route for couriers and goods that does not block the main entrance.</li>
                <li><strong>Pedestrian safety:</strong> Protected paths from the gate to the entrance.</li>
                <li><strong>Basement or stilt parking:</strong> Option on tighter plots, but needs careful planning for ventilation, drainage and waterproofing. Check whether it is allowed and practical for your plot.</li>
              </ul>
              <p className="mt-3">
                Parking decisions affect the building&apos;s design, cost and
                rentability, so decide them early.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Daylight, Comfort and Climate in Meerut
              </h3>
              <p className="mb-3">
                Meerut has hot summers, a monsoon, cool winters and winter fog. A
                comfortable office needs less cooling and artificial light.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Orientation:</strong> Shade the sides facing strong afternoon sun and place work areas to use daylight well.</li>
                <li><strong>Glass:</strong> Glass façades look modern but raise heat and cooling cost. Glass type, shading and orientation matter.</li>
                <li><strong>Shading:</strong> Projections, louvres and deep windows help reduce heat gain.</li>
                <li><strong>Natural light:</strong> Position workstations near windows where possible.</li>
                <li><strong>Ventilation:</strong> Openable windows, fresh-air provision and washroom exhaust.</li>
                <li><strong>Noise:</strong> Road noise and internal noise affect productivity. Plan wall, glass and layout choices accordingly.</li>
                <li><strong>Terrace use:</strong> A terrace can serve as a break area if planned with proper access and waterproofing.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The 10-Point Checklist for Choosing an Architect for Office Building in Meerut
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900">1. Do They Ask How the Building Will Be Used?</h4>
                  <p>Owner-use, rent-out and mixed buildings need different designs.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We start with your use and budget brief, before any drawing begins.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">2. Do They Study the Plot and Surroundings?</h4>
                  <p>
                    Road width, access, orientation, neighbours, slope and
                    drainage all shape the design.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We ask for plot details, photos and a location pin first, then plan a site visit within the arrangements confirmed for Meerut.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">3. Do They Plan Floor Plates and Column Grids Carefully?</h4>
                  <p>Flexible, efficient floors are the base of a good office building.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We show a typical floor with desks and cabins to scale, and discuss area efficiency openly.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">4. Do They Plan the Core Together?</h4>
                  <p>Lifts, stairs and washrooms should be planned as one system.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We plan vertical circulation, shafts and washrooms together, in coordination with the structural designer.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">5. Do They Plan Services Early?</h4>
                  <p>
                    Power, cooling, water and fire safety need space and
                    coordination from the start.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We plan service routes and equipment space with the layout, and coordinate specialist design with the relevant professionals.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">6. Do They Plan Parking and Access?</h4>
                  <p>Vehicles, visitors and deliveries should have clear routes.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We plan parking, entry and visitor flow as part of the layout, not as leftover space.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">7. Do They Explain Approvals Honestly?</h4>
                  <p>
                    Office buildings typically involve building plan approval,
                    fire safety requirements and other clearances, depending on
                    size and use. Rules change, so confirm the current position
                    with the relevant authorities.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We explain which approvals are likely to apply and plan the building with them in mind. Final requirements are confirmed with the relevant authorities.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">8. Do They Design to Your Budget and Allow Phasing?</h4>
                  <p>A design that exceeds your budget helps nobody.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We discuss your budget at the start and explain where to invest and where to save. You can try our free Budget Calculator at{" "}
                    <a href="https://www.mtboss.in/calculator" className="text-blue-600 underline">
                      https://www.mtboss.in/calculator
                    </a>
                    .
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
                  <p>
                    Ask for completed commercial projects and notice how the firm
                    communicates.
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
                <li>A fee or design promised without seeing the plot</li>
                <li>No questions about use, occupancy or tenants</li>
                <li>Promises of &quot;guaranteed approval&quot; or &quot;guaranteed rental income&quot;</li>
                <li>Only a 3D façade image offered as the &quot;full design&quot;</li>
                <li>No thought for lifts, parking, power or fire safety</li>
                <li>No written scope, stages or timeline</li>
                <li>Pressure to sign today for a &quot;special offer&quot;</li>
                <li>Vague answers about who prepares structural and services drawings</li>
                <li>Plans that maximise built-up area but leave poor usable area</li>
                <li>Refusal to show completed work</li>
              </ul>
              <p className="mt-3">
                If you notice two or more of these, get another opinion.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How to Compare Office Building Proposals Properly
              </h3>
              <p className="mb-3">
                Two proposals can look very different because they include
                different things. Compare:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Drawings included:</strong> Concept, floor plans, elevations, approval, working, structural, services</li>
                <li><strong>Services coordination:</strong> Electrical, AC, plumbing, fire safety, lifts</li>
                <li><strong>Approval support:</strong> What help is offered, and what is excluded</li>
                <li><strong>Interior scope:</strong> Shell only, or office interiors as well</li>
                <li><strong>Site visits and supervision:</strong> How many, and who is responsible</li>
                <li><strong>Timeline:</strong> Stage-wise dates</li>
                <li><strong>Fees and payment schedule:</strong> What is due and when</li>
                <li><strong>Change process:</strong> How extra work is priced and approved</li>
                <li><strong>Exclusions:</strong> Lifts, backup power, AC equipment, furniture and connections</li>
              </ul>
              <p className="mt-3">
                The lowest fee is not always the lowest cost. A weak design costs
                far more in lost area, rework and delays than any saving on fees.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Our Office Building Architecture and Related Services
              </h3>
              <p className="mb-3">
                Share your project with the team to confirm scope and
                arrangements for Meerut.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Concept and feasibility:</strong> Understanding your plot, use, budget and timeline</li>
                <li><strong>Office planning:</strong> Floor plates, core, parking, circulation and entrance</li>
                <li><strong>Architectural and working drawings:</strong> Details for construction</li>
                <li><strong>Building elevation:</strong> A front that suits your brand and street</li>
                <li><strong>Interior design:</strong> Reception, workstations, cabins, meeting rooms and common areas</li>
                <li><strong>Construction:</strong> Building contractor services, from grey structure to full turnkey, as agreed</li>
                <li><strong>Renovation and conversion:</strong> Updating an existing building or converting it for office use</li>
                <li><strong>Waterproofing and repair:</strong> Protecting terraces, washrooms and structure</li>
                <li><strong>Related services:</strong> Painter, plumber, electrician, carpenter, tile and marble and false ceiling through the same company</li>
              </ul>
              <p className="mt-3">
                Final scope for each project is discussed and confirmed with the
                MTBOSS team before work begins. For specialised systems such as
                lifts or central AC, we tell you honestly if a specialist or
                vendor should be involved.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Build in Phases: A Practical Option
              </h3>
              <p>
                You do not always need to finish everything at once. Some owners
                build the ground and first floors now and add floors later. Others
                complete the shell and fit out floors as tenants arrive. For this
                to work, the foundation, columns, staircase, lift shaft and
                service routes must be planned for later floors from day one. A
                good architect plans the whole building on paper so each phase
                fits the next and construction does not disturb running offices.
                Tell us early if you plan to expand.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Office Planning in Meerut: What to Think About
              </h3>
              <p className="mb-3">
                Meerut is a large city in western Uttar Pradesh, close to the
                Delhi–NCR region, with busy commercial roads and growing business
                corridors. Offices serve professionals, businesses, coaching and
                service firms, and visitors from nearby towns.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Location type:</strong> Main road, market area and new colony plots attract different tenants</li>
                <li><strong>Parking:</strong> Staff and visitors both need space</li>
                <li><strong>Climate:</strong> Hot summers, winter fog and the monsoon affect glass, cooling, waterproofing and finishes</li>
                <li><strong>Power reliability:</strong> Plan backup for critical needs</li>
                <li><strong>Dust:</strong> Choose surfaces that are easy to clean</li>
                <li><strong>Neighbours:</strong> Shared walls and drainage need careful planning</li>
                <li><strong>Future growth:</strong> Plan columns, lift shaft and services so extra floors can be added where permitted</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Our Process: Simple and Transparent
              </h3>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li><strong>Step 1: Contact us.</strong> Call, WhatsApp or use the &quot;Get a Construction Quote&quot; option on our website.</li>
                <li><strong>Step 2: Share your details.</strong> Plot size, location, photos, intended use, budget range and timeline.</li>
                <li><strong>Step 3: Brief and site visit.</strong> We discuss use, occupancy and budget, and study the plot within the arrangements confirmed for Meerut.</li>
                <li><strong>Step 4: Written proposal.</strong> Scope, drawings, stages, fees and timeline in writing.</li>
                <li><strong>Step 5: Concept layouts.</strong> Floor plates, core, parking and options for your feedback.</li>
                <li><strong>Step 6: Final plans and elevation.</strong> Reviewed with you, with sample layouts drawn to scale.</li>
                <li><strong>Step 7: Approval drawings.</strong> Prepared in the required format; final requirements are confirmed with the relevant authorities.</li>
                <li><strong>Step 8: Working and services drawings.</strong> Details for construction, coordinated with the structural designer.</li>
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
                      <td className="border border-gray-200 px-4 py-3">Owners still deciding on plot, use or budget</td>
                      <td className="border border-gray-200 px-4 py-3">Discussion, site study and recommendation</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Office plan and elevation</td>
                      <td className="border border-gray-200 px-4 py-3">Owners ready to start planning</td>
                      <td className="border border-gray-200 px-4 py-3">Concept, floor plans and façade</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Full drawing package</td>
                      <td className="border border-gray-200 px-4 py-3">Owners who want to build from complete drawings</td>
                      <td className="border border-gray-200 px-4 py-3">Plans, approval, working and services drawings</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Design with interiors</td>
                      <td className="border border-gray-200 px-4 py-3">Owner-use offices</td>
                      <td className="border border-gray-200 px-4 py-3">Architecture plus office interiors</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Design and build</td>
                      <td className="border border-gray-200 px-4 py-3">Owners who want one team to deliver</td>
                      <td className="border border-gray-200 px-4 py-3">Design, construction and finishing under one roof</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Renovation and conversion</td>
                      <td className="border border-gray-200 px-4 py-3">Existing buildings</td>
                      <td className="border border-gray-200 px-4 py-3">Layout changes, façade and upgrades</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Waterproofing and repair</td>
                      <td className="border border-gray-200 px-4 py-3">Buildings with leaks or damp</td>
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
              <p className="mb-3">The cost of an office building project depends on:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Plot size, built-up area and number of floors</li>
                <li>Structural design, column spacing and floor height</li>
                <li>Lifts, staircases and core design</li>
                <li>Services: electrical load, AC, fire safety, water and drainage</li>
                <li>Quality of materials and finishes</li>
                <li>Façade and glass</li>
                <li>Parking, basement or stilt, and external work</li>
                <li>Interiors, if included</li>
                <li>Structural and soil conditions</li>
                <li>Timeline and site access</li>
              </ul>
              <p className="mt-3">
                An accurate figure needs your plot details, a brief and a written
                proposal. Be careful with quotes given without seeing the plot,
                and with very low fees that skip site study or supervision. To
                begin planning, use the free MTBOSS Budget Calculator at{" "}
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
                Where Office Building Budgets Go Wrong
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>A design that does not match the budget from the start</li>
                <li>Maximising built-up area while losing usable area</li>
                <li>Forgetting parking, lifts and services space</li>
                <li>Underestimating electrical load and cooling</li>
                <li>Changing layouts after slabs are cast</li>
                <li>Heavy glass façades without budgeting for cooling and shading</li>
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
                <li>Plot documents, size and location pin</li>
                <li>Intended use: owner-use, rent-out or mixed</li>
                <li>Expected number of staff or tenants</li>
                <li>A budget range, with some reserve</li>
                <li>Number of floors and parking needs</li>
                <li>Reference photos of buildings you like</li>
                <li>Plans for future expansion</li>
                <li>Your timeline</li>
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
                <li><strong>Before buying a plot.</strong> An architect can check whether the plot suits your plan.</li>
                <li><strong>Before finalising your budget.</strong> Early advice shapes realistic expectations.</li>
                <li><strong>Before any construction starts.</strong> Design first, build second.</li>
                <li><strong>Before signing tenants.</strong> Layouts decide what can be let.</li>
                <li><strong>When planning expansion.</strong> Extra floors and lifts are easier to plan early.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Why Owners Consider MTBOSS for Office Building Projects
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Use first, design second.</strong> We start with how the building will be occupied and what you can spend.</li>
                <li><strong>Usable-area focus.</strong> We discuss efficiency, not just total area.</li>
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
                Mistakes People Make When Choosing an Office Building Architect
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Choosing only on the lowest fee</li>
                <li>Judging only by 3D façade images</li>
                <li>Hiring someone who has only designed homes</li>
                <li>Not sharing the intended use or budget</li>
                <li>Ignoring parking, lifts and services</li>
                <li>Using too much glass without planning for heat</li>
                <li>Not planning for future floors</li>
                <li>Starting construction before drawings are final</li>
                <li>Not getting scope, fees and timeline in writing</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Questions to Ask Before You Hire
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Have you planned commercial buildings, and can I see them?</li>
                <li>Will you visit the plot before designing?</li>
                <li>How will you plan floor plates, column grid and the core?</li>
                <li>How much of the built area will be usable?</li>
                <li>How will you plan parking and visitor flow?</li>
                <li>Who prepares structural and services drawings?</li>
                <li>What help will you give with approvals, and what is excluded?</li>
                <li>Can the building be built in phases?</li>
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
                <li>Photos of the plot and the surrounding road</li>
                <li>Intended use and number of floors or units</li>
                <li>Expected staff or tenant numbers and parking needs</li>
                <li>Your budget range and timeline</li>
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
                Contact MTBOSS: Architect for Office Building in Meerut
              </h3>
              <p className="mb-3">
                Planning a new office building, a conversion or a renovation, or
                want a second opinion on a plan or quote? Contact us now.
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
                If you want an architect for your office building in Meerut who
                plans usable floors, a sensible core and services, and puts
                everything in writing, MTBOSS invites you to contact the team and
                judge us on the checklist above.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Frequently Asked Questions (FAQs)
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900">1. How do I choose an architect for an office building in Meerut?</h4>
                  <p>
                    Look for an architect who asks how the building will be used
                    first, studies the plot, plans floor plates, core, parking and
                    services together and gives a written scope. Use the
                    checklist on this page to compare firms.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">2. Is MTBOSS the best architect for office buildings in Meerut?</h4>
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
                  <h4 className="font-semibold text-gray-900">4. What does an architect do for an office building?</h4>
                  <p>
                    An architect plans floors, the core, parking, circulation and
                    elevation, prepares drawings for approval and construction
                    and coordinates with structural, services and interior work.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">5. Can you design for rent-out buildings?</h4>
                  <p>
                    Yes. Tell us your plan, and we will discuss flexible floors,
                    separate entries and services suited to multiple tenants.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">6. Can the building be built in phases?</h4>
                  <p>
                    Often yes, if the foundation, columns, staircase and lift
                    shaft are planned for later floors from the start.
                    Feasibility depends on your plot and the relevant
                    authorities&apos; requirements.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">7. Do you also do office interiors?</h4>
                  <p>
                    Yes. We offer interior design and execution for reception,
                    workstations, cabins and meeting rooms, either with the
                    building or separately.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">8. Can MTBOSS handle design and construction together?</h4>
                  <p>
                    Yes. We offer architecture, interior, building elevation and
                    building contractor services, so one team can take your
                    project from concept to completion, as agreed in your written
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