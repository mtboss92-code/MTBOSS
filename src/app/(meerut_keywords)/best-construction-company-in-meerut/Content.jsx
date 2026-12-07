import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            A Ten-Point Check Before You Pay a Rupee
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section>
              <p>
                Every builder claims to be the best. The claim costs nothing, so
                it proves nothing. The best construction company for you is the
                one that can show completed work, explain its process, put prices
                and materials in writing and stay accountable after handover.
              </p>
              <p className="mt-3">
                Use the checklist on this page to compare any companies on your
                shortlist, including MTBOSS. If a company cannot answer these ten
                points clearly, keep looking.
              </p>
              <p className="mt-3">
                MTBOSS Construction Private Limited is a Moradabad-based
                architect, interior designer and construction company that
                builds residential projects from affordable housing to luxury
                villas, serving Moradabad and Bareilly with quality work,
                transparent pricing and on-time delivery.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The Ten-Point Scorecard for Choosing a Builder
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        #
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        What to check
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        A weak answer
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        A strong answer
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">1</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Completed work
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Only photos
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Plans, photos and a site you can visit
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">2</td>
                      <td className="border border-gray-200 px-4 py-3">Team</td>
                      <td className="border border-gray-200 px-4 py-3">
                        &ldquo;We have people&rdquo;
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Named engineer, supervisor and project head
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">3</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Design process
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Verbal ideas
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Layouts, elevation and 3D views
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">4</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Estimate
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        One lump sum
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Itemised with quantities and rates
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">5</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Materials
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        &ldquo;Good quality&rdquo;
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Named brands and grades in writing
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">6</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Contract
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Handshake
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Scope, schedule and payment stages in writing
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">7</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Site control
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Visits when called
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Daily supervision and stage inspections
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">8</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Payments
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Big advance
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Stage-wise payments tied to progress
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">9</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Communication
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Slow and vague
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Prompt, clear and regular updates
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">10</td>
                      <td className="border border-gray-200 px-4 py-3">
                        After handover
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Hard to reach
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Support for questions and fixes
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3">
                Give each point a score out of ten for every company. The totals
                usually make your decision easy.
              </p>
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
                Services Offered by MTBOSS for Meerut Clients
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Plot study and consultation:</strong> Understanding your
                  land, family needs and budget.
                </li>
                <li>
                  <strong>House construction:</strong> Independent houses,
                  bungalows, duplexes and villas.
                </li>
                <li>
                  <strong>Commercial construction:</strong> Shops, showrooms,
                  offices and small commercial buildings.
                </li>
                <li>
                  <strong>Extra floors:</strong> Adding space to existing
                  buildings after structural review.
                </li>
                <li>
                  <strong>Renovation and remodelling:</strong> Repairs, layout
                  changes and upgrades.
                </li>
                <li>
                  <strong>Architectural design and 3D views:</strong> See the
                  building before work starts.
                </li>
                <li>
                  <strong>Structural and services coordination:</strong>{" "}
                  Alignment with engineers for structure, electrical and
                  plumbing.
                </li>
                <li>
                  <strong>Itemised estimation:</strong> Cost outlines based on
                  agreed specifications.
                </li>
                <li>
                  <strong>Turnkey construction:</strong> Design, material, labour
                  and finishing through one company where the project allows.
                </li>
                <li>
                  <strong>Interior and exterior planning:</strong> Kitchens,
                  wardrobes, ceilings and facade planned with the building.
                </li>
                <li>
                  <strong>Waterproofing and repairs:</strong> Roof, bathroom and
                  wall protection.
                </li>
                <li>
                  <strong>Building materials:</strong> Cement, steel, bricks,
                  tiles and more through the website&apos;s Shop Now section.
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
                Proof You Can Ask Any Builder to Show
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Completed projects similar in size and type to yours.</li>
                <li>
                  Drawings behind those projects, not only finished photos.
                </li>
                <li>
                  An ongoing site where you can see supervision, safety and
                  cleanliness.
                </li>
                <li>
                  A sample estimate to check how clearly items are listed.
                </li>
                <li>
                  A sample agreement to see how scope and payments are written.
                </li>
                <li>Contact details of a past client willing to talk.</li>
                <li>
                  Named team members who will actually work on your project.
                </li>
              </ul>
              <p className="mt-3">
                A company comfortable with these requests is usually confident in
                its work.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Who Works on Your Project
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Role
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Responsibility
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Benefit to you
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Project head
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Overall direction and decisions
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        One accountable contact
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Architect or designer
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Layout, elevation and 3D views
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        A plan fitted to your plot
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Structural engineer
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Foundation, columns, beams and slabs
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Safe, durable structure
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Services coordinator
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Electrical, plumbing and drainage alignment
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Fewer clashes on site
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Estimator
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Itemised cost outline
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Transparent budget
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Site engineer and supervisor
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Daily checks against drawings
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Consistent quality
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Skilled workforce
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Masons, bar benders, carpenters, electricians, plumbers,
                        painters
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Craftsmanship decides durability
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Purchase and store team
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Material ordering and tracking
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Fewer delays and wastage
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Documents to Expect Before and During Construction
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Floor plans and elevation.</li>
                <li>3D views.</li>
                <li>
                  Approval drawings prepared for the relevant authority.
                </li>
                <li>Structural drawings.</li>
                <li>Electrical and plumbing layouts.</li>
                <li>Itemised estimate with quantities, rates and scope.</li>
                <li>
                  Specification sheet naming cement, steel, bricks, tiles, paint
                  and fittings.
                </li>
                <li>
                  Written agreement with scope, schedule, fees and payment
                  stages.
                </li>
                <li>Progress reports with photos and visits.</li>
                <li>Handover checklist reviewed together.</li>
                <li>Proper billing for payments made.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Questions That Separate Good Builders from Average Ones
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Who exactly will manage my site every day?</li>
                <li>Can I visit one completed and one ongoing project?</li>
                <li>What is included in the quote, and what is excluded?</li>
                <li>
                  Which brand and grade of cement, steel and bricks will be used?
                </li>
                <li>Who prepares and checks the structural design?</li>
                <li>How are payments linked to progress?</li>
                <li>
                  What happens if material prices change during construction?
                </li>
                <li>How do you handle delays?</li>
                <li>How are changes priced and approved?</li>
                <li>What support do I get after handover?</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Warning Signs to Walk Away From
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>A final price promised without seeing the plot or plan.</li>
                <li>A lump-sum quote with no breakdown.</li>
                <li>Vague answers on materials and brands.</li>
                <li>No written agreement.</li>
                <li>A large advance demanded early.</li>
                <li>Unrealistic promises on time and cost.</li>
                <li>No completed work to show.</li>
                <li>No named engineer or site contact.</li>
                <li>Pressure to decide quickly.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The Best Builder for Different Owners
              </h3>

              <h4 className="text-lg font-semibold text-gray-900 mt-4 mb-2">
                If you are building a family home
              </h4>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  You need layouts planned around your family, parking,
                  ventilation and future floors.
                </li>
                <li>
                  Look for a company that offers design, structure and finishing
                  through one team.
                </li>
              </ul>

              <h4 className="text-lg font-semibold text-gray-900 mt-4 mb-2">
                If you are building a duplex or villa
              </h4>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  You need careful staircase planning, structural coordination
                  and quality finishing.
                </li>
                <li>
                  Ask for sample drawings and a clear specification sheet.
                </li>
              </ul>

              <h4 className="text-lg font-semibold text-gray-900 mt-4 mb-2">
                If you are adding a floor
              </h4>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  You need a structural review of the existing building first.
                </li>
                <li>
                  Be wary of anyone who promises an extra floor without
                  inspecting the foundation.
                </li>
              </ul>

              <h4 className="text-lg font-semibold text-gray-900 mt-4 mb-2">
                If you are building a shop, showroom or office
              </h4>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  You need frontage, customer flow, services and a realistic
                  timeline.
                </li>
                <li>
                  Ask about ground-floor commercial and upper-floor residential
                  planning.
                </li>
              </ul>

              <h4 className="text-lg font-semibold text-gray-900 mt-4 mb-2">
                If you are renovating
              </h4>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  You need an honest assessment of what to repair, what to
                  replace and what to leave.
                </li>
                <li>
                  Ask for an itemised scope so the final bill matches
                  expectations.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How Quality Is Controlled on Site
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Drawing checks before work begins.</li>
                <li>Material approval through samples and specifications.</li>
                <li>
                  Stage inspections for foundation, columns, slabs, brickwork,
                  plaster, flooring, electrical, plumbing and finishing.
                </li>
                <li>Curing and basic testing for structural elements.</li>
                <li>Site safety for workers and neighbours.</li>
                <li>Change tracking with cost and time impact.</li>
                <li>Progress updates through photos and visits.</li>
                <li>Final inspection before handover.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The MTBOSS Construction Approach
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Listen first:</strong> Your needs and budget shape the
                  brief.
                </li>
                <li>
                  <strong>Study the plot:</strong> Site facts guide design.
                </li>
                <li>
                  <strong>Plan before building:</strong> Layout, structure and
                  services are coordinated before work starts.
                </li>
                <li>
                  <strong>Show it in 3D:</strong> Approve the design first.
                </li>
                <li>
                  <strong>Estimate clearly:</strong> Itemised quotes with named
                  specifications.
                </li>
                <li>
                  <strong>Supervise closely:</strong> Quality is checked at every
                  stage.
                </li>
                <li>
                  <strong>Communicate regularly:</strong> You see progress, not
                  promises.
                </li>
                <li>
                  <strong>Support after handover:</strong> Questions are welcome.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Choose Your Construction Package
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Design-only package:</strong> Plans and 3D views for
                  your own contractor.
                </li>
                <li>
                  <strong>Grey structure package:</strong> Foundation to roof,
                  where the project allows.
                </li>
                <li>
                  <strong>Complete construction package:</strong> Structure plus
                  finishing.
                </li>
                <li>
                  <strong>Turnkey package:</strong> Design, material, labour and
                  finishing through MTBOSS.
                </li>
                <li>
                  <strong>Extra floor package:</strong> Adding floors after
                  structural review.
                </li>
                <li>
                  <strong>Renovation package:</strong> Repairs, remodelling and
                  upgrades.
                </li>
                <li>
                  <strong>Commercial package:</strong> Shops, offices and
                  showrooms.
                </li>
                <li>
                  <strong>Design and interior package:</strong> Building plus
                  kitchens, wardrobes and ceilings.
                </li>
                <li>
                  <strong>Phase-wise plan:</strong> Construction in stages to
                  ease cash flow.
                </li>
              </ul>
              <p className="mt-3">
                Scope and specifications are agreed in writing before work
                begins, so you know exactly what is included.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Budget Priorities When Building
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>First:</strong> Plot study and design.
                </li>
                <li>
                  <strong>Second:</strong> Foundation and structure.
                </li>
                <li>
                  <strong>Third:</strong> Quality of cement, steel and bricks.
                </li>
                <li>
                  <strong>Fourth:</strong> Waterproofing.
                </li>
                <li>
                  <strong>Fifth:</strong> Electrical and plumbing.
                </li>
                <li>
                  <strong>Sixth:</strong> Doors, windows and flooring.
                </li>
                <li>
                  <strong>Seventh:</strong> Interiors and decor.
                </li>
              </ul>
              <p className="mt-3">
                Start with the free MTBOSS Budget Calculator on our website, then
                request a detailed quote after discussion of your project.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Meerut Planning Notes
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Growing city:</strong> Well-planned plots, parking and
                  future-ready design matter.
                </li>
                <li>
                  <strong>Plot sizes and neighbours:</strong> Setbacks, light and
                  privacy need planning.
                </li>
                <li>
                  <strong>Summer heat:</strong> Orientation and cross-ventilation
                  improve comfort.
                </li>
                <li>
                  <strong>Cold, foggy winters:</strong> Sunlit living areas help.
                </li>
                <li>
                  <strong>Monsoon rain:</strong> Drainage, waterproofing and
                  slopes need early planning.
                </li>
                <li>
                  <strong>Soil and foundation:</strong> Site conditions guide
                  foundation design.
                </li>
                <li>
                  <strong>Joint families:</strong> Flexible plans for future
                  floors.
                </li>
                <li>
                  <strong>Mixed-use plots:</strong> Shops below and homes above
                  need careful planning.
                </li>
                <li>
                  <strong>Approvals:</strong> Requirements depend on the plot and
                  the relevant authority.
                </li>
                <li>
                  <strong>Meerut enquiries:</strong> Meerut clients can reach
                  MTBOSS by phone, WhatsApp or the website, and the team confirms
                  project arrangements after discussion.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How MTBOSS Runs a Project
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Step 1: Enquiry.</strong> Contact MTBOSS by phone,
                  WhatsApp or website with your plot, needs and budget.
                </li>
                <li>
                  <strong>Step 2: Budget Calculator.</strong> The free Budget
                  Calculator on our website gives a starting estimate.
                </li>
                <li>
                  <strong>Step 3: Plot details.</strong> Share papers, photos,
                  measurements and your Meerut locality. The team will confirm
                  arrangements.
                </li>
                <li>
                  <strong>Step 4: Requirement review.</strong> We discuss rooms,
                  floors, parking and future plans.
                </li>
                <li>
                  <strong>Step 5: Concept layouts.</strong> Layouts are shared and
                  refined with your feedback.
                </li>
                <li>
                  <strong>Step 6: 3D views and elevation.</strong> See the
                  building before work starts.
                </li>
                <li>
                  <strong>Step 7: Approval drawings.</strong> Plans are prepared
                  for submission to the relevant authority.
                </li>
                <li>
                  <strong>Step 8: Structural and services design.</strong>{" "}
                  Engineers align structure, electrical and plumbing.
                </li>
                <li>
                  <strong>Step 9: Itemised estimate.</strong> Current rates and a
                  clear scope produce a realistic item-wise cost outline.
                </li>
                <li>
                  <strong>Step 10: Agreement.</strong> Scope, specifications,
                  timeline and payment stages are written down.
                </li>
                <li>
                  <strong>Step 11: Construction.</strong> Where MTBOSS builds the
                  project, design and execution are coordinated with regular
                  updates.
                </li>
                <li>
                  <strong>Step 12: Finishing.</strong> Plaster, flooring,
                  electrical, plumbing, painting and fittings are completed and
                  inspected.
                </li>
                <li>
                  <strong>Step 13: Handover.</strong> A final walk-through and
                  correction of small defects precede handover.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What Affects Construction Cost in Meerut
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Built-up area.</li>
                <li>Number of floors.</li>
                <li>Foundation type.</li>
                <li>Design complexity.</li>
                <li>Material grade.</li>
                <li>Finishing level.</li>
                <li>Plot access.</li>
                <li>Approvals and consultants.</li>
                <li>Timeline.</li>
                <li>Changes during construction.</li>
                <li>Market rates for cement and steel.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Common Mistakes When Choosing a Builder
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Choosing only the lowest quote.</li>
                <li>Accepting a lump-sum price.</li>
                <li>Starting before design and approvals are settled.</li>
                <li>Not naming materials and brands in the contract.</li>
                <li>Paying a large advance without written terms.</li>
                <li>Ignoring waterproofing and drainage.</li>
                <li>Changing the design after the structure is built.</li>
                <li>
                  Managing every trade separately without a coordinator.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What to Share at Your First Consultation
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Plot details:</strong> Locality in Meerut, size, shape,
                  direction and road width.
                </li>
                <li>Ownership papers.</li>
                <li>Project type.</li>
                <li>Requirement list.</li>
                <li>Family or business details.</li>
                <li>Existing building drawings and photos, if any.</li>
                <li>Budget range.</li>
                <li>Timeline.</li>
                <li>Vastu preferences.</li>
                <li>Approval status.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                More MTBOSS Services for Homeowners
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
                Why Consider MTBOSS
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Architect, interior designer and builder:</strong>{" "}
                  Design, interiors and construction coordinated together.
                </li>
                <li>
                  <strong>Team approach:</strong> Design, civil, electrical,
                  ceiling, carpentry and finishing planned together, which helps
                  reduce delays and repeat work.
                </li>
                <li>
                  <strong>Construction know-how:</strong> Designs shaped by how
                  buildings are actually built.
                </li>
                <li>3D design before work.</li>
                <li>Free Budget Calculator.</li>
                <li>
                  <strong>Transparent estimates:</strong> Written, itemised
                  quotes with scope and specifications stated clearly.
                </li>
                <li>
                  <strong>Residential range:</strong> From affordable homes to
                  luxury villas under one company.
                </li>
                <li>
                  <strong>Engineering-led approach:</strong> Engineering
                  excellence, transparent pricing and on-time delivery.
                </li>
                <li>
                  <strong>Visible track record:</strong> A project gallery and
                  blog on our website.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Contact MTBOSS: Construction Enquiries from Meerut
              </h3>
              <p className="mb-3">
                Use the scorecard, then put MTBOSS to the test. Send your plot
                photos and details on WhatsApp today.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Website:</strong>{" "}
                  <a
                    href="https://www.mtboss.in"
                    className="text-blue-600 underline"
                    target="_blank"
                    rel="noopener noreferrer"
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
                    href="https://wa.me/9458410866"
                    className="text-blue-600 underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    https://wa.me/9458410866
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
                  India
                </li>
                <li>
                  <strong>Useful pages:</strong>{" "}
                  <a
                    href="https://www.mtboss.in/quick/architecture-interior"
                    className="text-blue-600 underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Architecture and interior
                  </a>{" "}
                  |{" "}
                  <a
                    href="https://www.mtboss.in/calculator"
                    className="text-blue-600 underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Budget calculator
                  </a>{" "}
                  |{" "}
                  <a
                    href="https://www.mtboss.in/FeaturedProjects/ProjectGallery"
                    className="text-blue-600 underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Project gallery
                  </a>
                </li>
              </ul>
              <p className="mt-3">
                Free Quote: Use the “Get a Construction Quote” option on the
                website, or contact the team directly by phone or WhatsApp.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Frequently Asked Questions (FAQs)
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Q1. Who is the best construction company in
                  Meerut?</strong>
                  <br />
                  The best company is the one that shows completed work, names
                  its team, gives an itemised estimate, writes materials into the
                  contract, supervises the site and supports you after handover.
                  Use the ten-point scorecard to compare.
                </li>
                <li>
                  <strong>Q2. Does MTBOSS provide construction services in
                  Meerut?</strong>
                  <br />
                  MTBOSS Construction Private Limited is a Moradabad-based
                  architect, interior designer and construction company that
                  serves Moradabad and Bareilly. Meerut clients can contact the
                  team with their requirement, and the team will confirm
                  availability and arrangements after discussion.
                </li>
                <li>
                  <strong>Q3. How much does house construction cost in
                  Meerut?</strong>
                  <br />
                  It depends on area, floors, foundation, design, material grade
                  and finishing level, so a clear figure is given after
                  discussion. Use the free Budget Calculator on the MTBOSS
                  website, or request a detailed quote.
                </li>
                <li>
                  <strong>Q4. Should I choose the cheapest quote?</strong>
                  <br />
                  Compare scope, materials and brands first. A low quote with
                  missing items often costs more by the end of the project.
                </li>
                <li>
                  <strong>Q5. Will I see the design before construction
                  starts?</strong>
                  <br />
                  Yes. Layouts and 3D views are shared and refined with your
                  feedback, and scope and specifications are written down before
                  work begins.
                </li>
                <li>
                  <strong>Q6. How should payments be structured?</strong>
                  <br />
                  Prefer stage-wise payments tied to progress, with the schedule
                  written in the agreement.
                </li>
                <li>
                  <strong>Q7. What should I send first to get a quote?</strong>
                  <br />
                  Your locality, plot size and photos, requirement list, budget
                  range and any existing plans.
                </li>
              </ul>
            </section>
          </div>
        </div>

        {/* Form Section */}
        <div className="w-full lg:w-[450px] p-8 order-2 lg:order-2">
          <div className="lg:sticky lg:top-28">
            <LandingEnquiry />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Content;