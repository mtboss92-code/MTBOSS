import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            Design Your Home or Building with Clear Plans, Smart Layouts and
            Construction-Ready Drawings
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section>
              <p>
                Before the first brick is laid, a building is already decided on
                paper. How much light your rooms get, whether the kitchen is
                where it should be, how the staircase flows, whether the
                structure is economical, whether the plan can be approved and
                whether the budget will survive construction are all settled at
                the design stage.
              </p>

              <p className="mt-3">
                Mistakes made on paper are cheap to fix. The same mistakes found
                after the slab is cast are painful and expensive.
              </p>

              <p className="mt-3">
                That is what a good architect is for. The right architect in
                Meerut does not just draw a plan. They listen to how you live or
                work, study your plot, balance your wishes against rules and
                budget, coordinate with structural and services engineers,
                prepare drawings that builders can follow and help you avoid
                costly surprises on site.
              </p>

              <p className="mt-3">
                This page explains how architectural services work and how
                MTBOSS approaches them. MTBOSS Construction Private Limited is a
                Moradabad-based architect, interior designer and construction
                company that builds residential projects from affordable housing
                to luxury villas, serving Moradabad and Bareilly with quality
                work, transparent pricing and on-time delivery.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What an Architect Does at a Glance
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Stage
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        What the architect handles
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Why it matters
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Brief and site study
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Understanding needs, plot, orientation and rules
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        The design starts from facts, not guesses
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Concept design
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Layout, zoning, room sizes and look
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        You see your ideas take shape
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Plans, elevations and 3D views
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Floor plans, front design and visuals
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        You can judge the building before it exists
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Approval drawings
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Drawings prepared for the relevant authority
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Reduces delays in the approval stage
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Working drawings
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Dimensions, sections, details and schedules
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Builders can follow the design accurately
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Coordination
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Structure, electrical, plumbing and services
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Fewer clashes on site
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Site guidance
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Visits and clarifications during construction
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        The building matches the design
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Finishing and handover
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Materials, details and final checks
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        A tidy, complete result
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                MTBOSS Construction Private Limited
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  A Moradabad-based company offering construction services,
                  doorstep home services, verified property transactions and
                  building materials under one company.
                </li>
                <li>
                  Office at Harthala, Kanth Road, Behind KR Collection, near
                  Domino&apos;s, Moradabad.
                </li>
                <li>
                  Serving Moradabad and Bareilly with residential projects from
                  affordable housing to luxury villas.
                </li>
                <li>
                  A project gallery and blog on the website let prospective
                  clients review completed work.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Architectural Services Offered by MTBOSS for Meerut Clients
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Site study and requirement discussion:</strong>{" "}
                  Understanding your plot, family or business needs and budget.
                </li>
                <li>
                  <strong>Residential architecture:</strong> Houses, bungalows,
                  villas, apartments and extra floors.
                </li>
                <li>
                  <strong>Commercial architecture:</strong> Shops, showrooms,
                  offices, shopping spaces and similar buildings.
                </li>
                <li>
                  <strong>Institutional and hospitality planning:</strong>{" "}
                  Schools, hostels, hotels and clinics, depending on the
                  project.
                </li>
                <li>
                  <strong>Concept layouts and 3D views:</strong> Visual designs
                  so you can see the building before work starts.
                </li>
                <li>
                  <strong>Elevation design:</strong> Front and side facade
                  design with materials and colours.
                </li>
                <li>
                  <strong>Approval drawings:</strong> Drawings prepared for
                  submission to the relevant authority.
                </li>
                <li>
                  <strong>Structural and services coordination:</strong> Working
                  with engineers so structure, wiring and plumbing fit the
                  design.
                </li>
                <li>
                  <strong>Working drawings and details:</strong> Drawings that
                  guide construction on site.
                </li>
                <li>
                  <strong>Interior and exterior planning:</strong> Rooms,
                  kitchens, wardrobes, ceilings and facade planned with the
                  building.
                </li>
                <li>
                  <strong>Estimate support:</strong> Itemised cost outlines
                  based on the design and agreed specifications.
                </li>
                <li>
                  <strong>Construction support:</strong> Turnkey and civil
                  execution through MTBOSS where the project allows.
                </li>
                <li>
                  <strong>Renovation and remodelling design:</strong> Redesigning
                  existing buildings and adding floors.
                </li>
              </ul>

              <p className="mt-3">
                Final scope for each project is discussed and confirmed with the
                MTBOSS team before work begins. Specialist items, such as
                detailed structural design, are coordinated with the relevant
                engineers.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Architect, Builder or Engineer: Who Does What?
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Role
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Main job
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Where they help most
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Architect
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Designs spaces, layout, look and function
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Concept, planning, drawings, coordination
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Structural engineer
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Designs the frame, foundation and load-bearing parts
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Safety and strength of the structure
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Builder or contractor
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Constructs the building on site
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Execution, labour and materials
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Interior designer
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Plans interiors, furniture and finishes
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Rooms, storage, ceilings and decor
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Services consultants
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Plan electrical, plumbing and ventilation
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Comfort and safety systems
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Design-build company
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Combines design and construction
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        One point of contact from plan to handover
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="mt-3">
                A company like MTBOSS, which works as architect, interior
                designer and builder, can coordinate these roles together, which
                helps reduce gaps between design and construction.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Why Hire an Architect Before You Build
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Better use of your plot:</strong> Smart planning gets
                  more usable space from the same area.
                </li>
                <li>
                  <strong>Fewer expensive changes:</strong> Problems are solved
                  on paper, not on site.
                </li>
                <li>
                  <strong>Light, air and comfort:</strong> Orientation and
                  ventilation are planned from the start.
                </li>
                <li>
                  <strong>Cost control:</strong> Material choices and structural
                  efficiency affect the final budget.
                </li>
                <li>
                  <strong>Approval readiness:</strong> Drawings prepared with
                  rules in mind reduce delays.
                </li>
                <li>
                  <strong>Future flexibility:</strong> Space for extra floors,
                  extra rooms and changing needs.
                </li>
                <li>
                  <strong>Style and identity:</strong> A design that suits your
                  taste and neighbourhood.
                </li>
                <li>
                  <strong>Resale value:</strong> A well-planned building appeals
                  to future buyers and tenants.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Architecture for Different Project Types
              </h3>

              <p className="mb-3">
                MTBOSS plans residential, commercial, institutional and
                hospitality projects according to the space, users and purpose
                of the building.
              </p>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Independent houses and bungalows:</strong> Layouts for
                  family living with parking, garden and future expansion.
                </li>
                <li>
                  <strong>Villas and farmhouses:</strong> Larger plans with
                  outdoor living and landscape.
                </li>
                <li>
                  <strong>Apartments and multi-storey homes:</strong> Efficient
                  floor plans, stairs, lifts and shared spaces.
                </li>
                <li>
                  <strong>Extra floors and remodelling:</strong> Adding space to
                  existing buildings safely.
                </li>
                <li>
                  <strong>Shops and showrooms:</strong> Frontage, display,
                  storage and customer flow.
                </li>
                <li>
                  <strong>Offices:</strong> Working layouts, meeting rooms,
                  reception and services.
                </li>
                <li>
                  <strong>Shopping complexes:</strong> Circulation, parking,
                  shop mix and facade.
                </li>
                <li>
                  <strong>Restaurants and cafes:</strong> Kitchen planning,
                  seating and ventilation.
                </li>
                <li>
                  <strong>Schools and colleges:</strong> Classrooms, labs,
                  circulation and safety.
                </li>
                <li>
                  <strong>Hostels and PGs:</strong> Rooms, shared spaces and
                  services.
                </li>
                <li>
                  <strong>Hotels and guest houses:</strong> Rooms, lobby,
                  back-of-house and guest comfort.
                </li>
                <li>
                  <strong>Clinics and nursing homes:</strong> Patient flow,
                  hygiene and services planning.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Planning Your Plot: What the Architect Looks At
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Plot size and shape:</strong> Dimensions, corners and
                  any irregularities.
                </li>
                <li>
                  <strong>Direction and sunlight:</strong> Where the sun and
                  wind come from.
                </li>
                <li>
                  <strong>Road, entry and parking:</strong> How people and
                  vehicles will reach the building.
                </li>
                <li>
                  <strong>Surrounding buildings:</strong> Privacy, views and
                  neighbouring heights.
                </li>
                <li>
                  <strong>Soil and drainage:</strong> Water flow, ground
                  conditions and foundation needs.
                </li>
                <li>
                  <strong>Setbacks and building rules:</strong> Open spaces and
                  limits set by the relevant authority.
                </li>
                <li>
                  <strong>Utilities:</strong> Water, electricity, sewage and gas
                  access.
                </li>
                <li>
                  <strong>Future plans:</strong> Extra floors, shops on the
                  ground floor or additional rooms.
                </li>
                <li>
                  <strong>Vastu preferences:</strong> Any layout requirements
                  you wish to follow.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Documents and Details to Keep Ready
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Plot ownership papers: sale deed or related documents.</li>
                <li>
                  Plot measurements and a site map: dimensions and boundaries.
                </li>
                <li>
                  Photos of the site: different angles, including the road and
                  neighbours.
                </li>
                <li>
                  Approval or sanction details: any earlier plans or permissions
                  for the plot.
                </li>
                <li>
                  Existing building drawings: for renovation or extra-floor
                  projects.
                </li>
                <li>
                  Requirement list: rooms, floors, parking, shops or special
                  spaces needed.
                </li>
                <li>
                  Budget range: the amount you are comfortable spending.
                </li>
                <li>Timeline: when you want to start and finish.</li>
                <li>Reference images: buildings and designs you like.</li>
              </ul>

              <p className="mt-3">
                Document requirements depend on the project and the authority,
                and the team can explain what is needed after discussion.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Our Architecture and Design Approach
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Listen first:</strong> Your needs, habits and budget
                  shape the brief.
                </li>
                <li>
                  <strong>Study the plot:</strong> Site facts guide design, not
                  assumptions.
                </li>
                <li>
                  <strong>Draft smart layouts:</strong> Rooms, circulation,
                  light and ventilation planned together.
                </li>
                <li>
                  <strong>Visualise before building:</strong> 3D views let you
                  judge the design.
                </li>
                <li>
                  <strong>Coordinate with engineers:</strong> Structure and
                  services fit the architecture.
                </li>
                <li>
                  <strong>Plan the budget:</strong> Materials and specifications
                  aligned with your range.
                </li>
                <li>
                  <strong>Prepare clear drawings:</strong> Plans and details
                  that builders can follow.
                </li>
                <li>
                  <strong>Support construction:</strong> Guidance during
                  building to keep the design on track.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Choose Your Architectural Package
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Concept design package:</strong> Layouts and visuals
                  to explore ideas.
                </li>
                <li>
                  <strong>Approval drawing package:</strong> Plans prepared for
                  submission.
                </li>
                <li>
                  <strong>Full architectural package:</strong> Concept, approval
                  and working drawings.
                </li>
                <li>
                  <strong>Design and coordination package:</strong> Architecture
                  plus structural and services coordination.
                </li>
                <li>
                  <strong>Design and interior package:</strong> Building design
                  with interior planning.
                </li>
                <li>
                  <strong>Turnkey design-build package:</strong> Design and
                  construction through one team.
                </li>
                <li>
                  <strong>Renovation design package:</strong> Redesign of an
                  existing building or an extra floor.
                </li>
                <li>
                  <strong>Commercial design package:</strong> Shops, offices and
                  showrooms with facade and layout.
                </li>
                <li>
                  <strong>Phase-wise plan:</strong> Design delivered in stages
                  to match your budget.
                </li>
              </ul>

              <p className="mt-3">
                Scope and specifications are agreed in writing before work
                begins, so you know exactly what is included.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Budget Priorities When Hiring an Architect
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>First: Site study and brief.</strong> A clear brief
                  prevents expensive changes later.
                </li>
                <li>
                  <strong>Second: Layout and structure.</strong> A smart plan
                  and sound structure save money and trouble.
                </li>
                <li>
                  <strong>Third: Approval-ready drawings.</strong> Proper
                  drawings reduce delays.
                </li>
                <li>
                  <strong>Fourth: Working drawings.</strong> Detailed drawings
                  reduce confusion and wastage on site.
                </li>
                <li>
                  <strong>Fifth: Services planning.</strong> Electrical,
                  plumbing and ventilation are hard to change later.
                </li>
                <li>
                  <strong>Sixth: Facade and finishes.</strong> Choose for
                  durability and style within your budget.
                </li>
                <li>
                  <strong>Seventh: Interiors and decor.</strong> Can be phased
                  and upgraded over time.
                </li>
              </ul>

              <p className="mt-3">
                Start with the free MTBOSS Budget Calculator on our website,
                then request a detailed quote after discussion of your project.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Meerut Planning Notes for Architecture
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Growing NCR region:</strong> Meerut&apos;s growth
                  brings demand for efficient plots, parking and future-ready
                  design.
                </li>
                <li>
                  <strong>Plot sizes and neighbouring buildings:</strong>{" "}
                  Planning must respect setbacks, light and privacy.
                </li>
                <li>
                  <strong>Summer heat:</strong> Orientation, shading and
                  cross-ventilation improve comfort.
                </li>
                <li>
                  <strong>Winter chill and fog:</strong> Sunlit living areas and
                  good insulation help.
                </li>
                <li>
                  <strong>Monsoon rain:</strong> Drainage, waterproofing and
                  slopes need early planning.
                </li>
                <li>
                  <strong>Dust and traffic:</strong> Facade choice, window
                  design and boundary planning matter on busy roads.
                </li>
                <li>
                  <strong>Joint and extended families:</strong> Flexible plans
                  for several generations and future extra floors.
                </li>
                <li>
                  <strong>Business-friendly plots:</strong> Ground-floor shops
                  or offices with homes above need careful planning.
                </li>
                <li>
                  <strong>Approvals:</strong> Building plan approval
                  requirements depend on the plot and the relevant authority, so
                  plan for them early.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How MTBOSS Approaches an Architecture Project
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Step 1: Enquiry and discussion.</strong> You contact
                  MTBOSS through the website, phone or WhatsApp and share your
                  plot, needs and budget.
                </li>
                <li>
                  <strong>Step 2: Budget Calculator.</strong> The free Budget
                  Calculator on our website gives a starting estimate before
                  detailed planning.
                </li>
                <li>
                  <strong>Step 3: Site details and study.</strong> Plot photos,
                  measurements and papers are reviewed. Share your locality in
                  Meerut, and the team will confirm arrangements.
                </li>
                <li>
                  <strong>Step 4: Requirement review.</strong> You and the team
                  discuss rooms, family or business needs and future plans.
                </li>
                <li>
                  <strong>Step 5: Concept layouts.</strong> Layout ideas are
                  shared and refined with your feedback.
                </li>
                <li>
                  <strong>Step 6: 3D views and elevation.</strong> The building
                  is shown in 3D so you can see the result before work starts.
                </li>
                <li>
                  <strong>Step 7: Approval drawings.</strong> Plans are prepared
                  for submission to the relevant authority.
                </li>
                <li>
                  <strong>Step 8: Structural and services coordination.</strong>{" "}
                  Engineers and the design team align structure, electrical and
                  plumbing.
                </li>
                <li>
                  <strong>Step 9: Itemised estimate.</strong> Current material
                  rates and a clear scope help prepare a realistic, item-wise
                  cost outline.
                </li>
                <li>
                  <strong>Step 10: Specifications and agreement.</strong> Scope,
                  materials, timeline and payment stages are written down before
                  work begins.
                </li>
                <li>
                  <strong>Step 11: Working drawings.</strong> Detailed drawings
                  guide construction.
                </li>
                <li>
                  <strong>Step 12: Construction and guidance.</strong> Where
                  MTBOSS builds the project, design and execution are
                  coordinated, with guidance during construction.
                </li>
                <li>
                  <strong>Step 13: Inspection and handover.</strong> A final
                  walk-through and correction of small defects precede handover.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Factors That Affect Architect Fees and Project Cost in Meerut
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Type and size of the project:</strong> Larger or more
                  complex buildings need more design effort.
                </li>
                <li>
                  <strong>Plot size and shape:</strong> Irregular plots need
                  more planning.
                </li>
                <li>
                  <strong>Scope of services:</strong> Concept only, approval
                  drawings, working drawings or full coordination.
                </li>
                <li>
                  <strong>Number of floors and basement:</strong> More levels
                  mean more drawings and coordination.
                </li>
                <li>
                  <strong>Design complexity:</strong> Custom facades, double
                  heights and special features add effort.
                </li>
                <li>
                  <strong>Interior and landscape planning:</strong> Included or
                  handled separately.
                </li>
                <li>
                  <strong>Approval requirements:</strong> Depend on the plot and
                  the authority.
                </li>
                <li>
                  <strong>Structural and services consultants:</strong> Their
                  work adds to the project scope.
                </li>
                <li>
                  <strong>Site visits and supervision:</strong> Frequency and
                  duration affect effort.
                </li>
                <li>
                  <strong>Revisions and changes:</strong> Changes after approval
                  can add cost and delay.
                </li>
                <li>
                  <strong>Timeline:</strong> Faster schedules can affect cost.
                </li>
                <li>
                  <strong>Material and finish level:</strong> Affects the
                  construction budget.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Common Mistakes When Planning a Building
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  Buying plans from a catalogue without studying your plot.
                </li>
                <li>
                  Starting construction before the design and approvals are
                  settled.
                </li>
                <li>Ignoring orientation, light and ventilation.</li>
                <li>Forgetting parking, stairs and future extra floors.</li>
                <li>
                  Treating structure, electrical and plumbing as afterthoughts.
                </li>
                <li>Choosing finishes before fixing the layout.</li>
                <li>Changing the design after the structure is built.</li>
                <li>
                  Selecting an architect and builder who do not coordinate with
                  each other.
                </li>
                <li>Not putting scope, timeline and payments in writing.</li>
                <li>
                  Hiring separate agencies for design, structure, interiors and
                  construction and managing them alone.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What to Share at Your First Consultation
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Plot details:</strong> Locality in Meerut, size,
                  shape, direction and road width.
                </li>
                <li>
                  <strong>Project type:</strong> House, villa, apartment, shop,
                  office, school, hostel or other.
                </li>
                <li>
                  <strong>Requirement list:</strong> Rooms, floors, parking,
                  shops or special spaces needed.
                </li>
                <li>
                  <strong>Family or business details:</strong> Members,
                  children, elders, staff and customers.
                </li>
                <li>
                  <strong>Existing building:</strong> Drawings and photos for
                  renovation or extra-floor projects.
                </li>
                <li>
                  <strong>Budget range:</strong> The amount you are comfortable
                  spending, with any reserve.
                </li>
                <li>
                  <strong>Timeline:</strong> When you want to start and finish.
                </li>
                <li>
                  <strong>Style preferences:</strong> Colours, materials and
                  reference photos.
                </li>
                <li>
                  <strong>Vastu preferences:</strong> Any layout requirements.
                </li>
                <li>
                  <strong>Approval status:</strong> Any earlier plans or
                  permissions for the plot.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                MTBOSS Services for Homeowners
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Construction and renovation:</strong> New homes, extra
                  floors, remodelling, repairs and waterproofing.
                </li>
                <li>
                  <strong>Property services:</strong> Verified property buying,
                  selling and renting.
                </li>
                <li>
                  <strong>Doorstep home services:</strong> Electrician, plumber,
                  AC repair, pest control, painter and carpenter services.
                </li>
                <li>
                  <strong>Building materials:</strong> Cement, steel, bricks,
                  tiles and more through the Shop Now section of the website.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Why Choose MTBOSS as Your Architect
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Architect, interior designer and builder:</strong>{" "}
                  Design, interiors and construction coordinated together.
                </li>
                <li>
                  <strong>Construction know-how:</strong> Designs shaped by how
                  buildings are actually built.
                </li>
                <li>
                  <strong>3D design before work:</strong> You see the building
                  before it is built.
                </li>
                <li>
                  <strong>Free Budget Calculator:</strong> A simple way to get a
                  starting estimate.
                </li>
                <li>
                  <strong>Transparent estimates:</strong> Written, itemised
                  quotes with scope and specifications stated clearly.
                </li>
                <li>
                  <strong>Single-team coordination:</strong> Architecture, civil,
                  electrical, ceiling, carpentry and finishing planned together,
                  which helps reduce delays and repeat work.
                </li>
                <li>
                  <strong>Residential range:</strong> From affordable homes to
                  luxury villas under one company.
                </li>
                <li>
                  <strong>Engineering-led approach:</strong> Work framed around
                  engineering excellence, transparent pricing and on-time
                  delivery.
                </li>
                <li>
                  <strong>Visible track record:</strong> A project gallery and
                  blog on our website.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Contact MTBOSS: Architect in Meerut
              </h3>

              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Website:</strong>{" "}
                  <a
                    href="https://www.mtboss.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline"
                  >
                    www.mtboss.in
                  </a>
                </li>
                <li>
                  <strong>Phone:</strong>{" "}
                  <a
                    href="tel:+919458410866"
                    className="text-blue-600 underline"
                  >
                    +91 94584 10866
                  </a>
                </li>
                <li>
                  <strong>WhatsApp:</strong>{" "}
                  <a
                    href="https://wa.me/919458410866"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline"
                  >
                    Chat with MTBOSS on WhatsApp
                  </a>
                </li>
                <li>
                  <strong>Email:</strong>{" "}
                  <a
                    href="mailto:mtboss2016@gmail.com"
                    className="text-blue-600 underline"
                  >
                    mtboss2016@gmail.com
                  </a>
                </li>
                <li>
                  <strong>Office Address:</strong> Harthala, Kanth Road, Behind
                  KR Collection, near Domino&apos;s, Moradabad, Uttar Pradesh,
                  India.
                </li>
                <li>
                  <strong>Free Quote:</strong> Use the &quot;Get a Construction
                  Quote&quot; option on the website, or contact the team
                  directly by phone or WhatsApp.
                </li>
              </ul>

              <p className="mt-3">
                Ready to plan your building? Send your plot photos and details
                on WhatsApp or call today, and our team will guide you on the
                next step.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Frequently Asked Questions (FAQs)
              </h3>

              <div className="space-y-4">
                <div>
                  <p className="font-semibold text-gray-900">
                    What does an architect do?
                  </p>
                  <p>
                    An architect studies your needs and plot, designs layouts
                    and elevations, prepares drawings for approval and
                    construction, coordinates with engineers and guides the
                    project so the building matches the design.
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-gray-900">
                    Does MTBOSS provide architect services in Meerut?
                  </p>
                  <p>
                    MTBOSS Construction Private Limited is a Moradabad-based
                    architect, interior designer and construction company that
                    serves Moradabad and Bareilly. Meerut clients can contact
                    the team with their requirement, and the team will confirm
                    availability and arrangements after discussion.
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-gray-900">
                    When should I hire an architect?
                  </p>
                  <p>
                    Before you buy plans or start construction. Early design
                    decisions affect cost, comfort and approvals.
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-gray-900">
                    Do I need both an architect and a builder?
                  </p>
                  <p>
                    You need both design and construction. A company like
                    MTBOSS that offers both can coordinate them under one team,
                    which helps reduce gaps.
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-gray-900">
                    Will I see the design before work starts?
                  </p>
                  <p>
                    Yes. Layouts and designs are shared and refined with your
                    feedback, with 3D views before execution, and scope and
                    specifications are written down before work begins.
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-gray-900">
                    Can you redesign an existing building or add a floor?
                  </p>
                  <p>
                    Yes. Renovation and extra-floor projects can be planned,
                    subject to the condition of the existing structure and the
                    relevant rules.
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-gray-900">
                    How much do architect fees and design cost in Meerut?
                  </p>
                  <p>
                    They depend on project type, size, scope of services,
                    complexity and approvals, so a clear figure is given after
                    discussion. Use the free Budget Calculator on the MTBOSS
                    website, or request a detailed quote.
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-gray-900">
                    How do I get started?
                  </p>
                  <p>
                    Call or WhatsApp +91 94584 10866, or use the quote option on
                    mtboss.in, and share your plot details, photos and
                    requirement.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Enquiry Section */}
        <div className="w-full lg:w-[380px] px-4 sm:px-8 py-12 order-2 lg:order-2">
          <LandingEnquiry />
        </div>
      </div>
    </div>
  );
};

export default Content;