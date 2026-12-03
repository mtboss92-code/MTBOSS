// app/(meerut_keywords)/best-architect-in-meerut/Content.jsx
import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            What &quot;Best&quot; Really Means and How to Choose the Right
            Partner for Your Building
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section>
              <p>
                Everyone searching for the best architect in Meerut is really
                asking the same thing: who can I trust with the biggest spending
                decision of my life? A house, shop or office will stand for
                decades, cost a large sum and affect daily comfort or business
                for years. The wrong choice shows up later as dark rooms, wasted
                corridors, leaking terraces, structural compromises, approval
                problems and a budget that kept growing.
              </p>
              <p className="mt-3">
                But &quot;best&quot; is not a single, universal title. The best
                architect for a compact family house on a narrow plot is not
                necessarily the best for a multi-storey commercial building or a
                farmhouse. The best choice is the architect whose approach,
                experience, communication and working style match your project.
              </p>
              <p className="mt-3">
                This page gives you a practical way to judge any architect or
                design-build company, and explains how MTBOSS works. MTBOSS
                Construction Private Limited is a Moradabad-based architect,
                interior designer and construction company that builds
                residential projects from affordable housing to luxury villas,
                serving Moradabad and Bareilly with quality work, transparent
                pricing and on-time delivery.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The Best Architect Scorecard
              </h3>
              <p className="mb-3">
                Use this checklist to compare any architect, design studio or
                design-build firm.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        What to judge
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Good sign
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Warning sign
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Listening</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Asks about your family, habits, business and budget first
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Starts selling a ready-made design immediately
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Site study</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Visits or studies the plot, direction, road and
                        surroundings
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Draws a plan without seeing the plot
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Design thinking
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Explains why rooms are placed where they are
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Gives only pretty pictures, no reasoning
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">3D visuals</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Shows the building before construction
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        No visuals, only a flat plan
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Structure and services
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Coordinates with structural and services engineers
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Treats structure and wiring as someone else&apos;s
                        problem
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Approvals</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Understands the approval process and prepares drawings
                        accordingly
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Makes unrealistic promises about approvals
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Budget awareness
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Talks about cost early and links design to your range
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Ignores budget until construction starts
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Written scope
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Lists services, deliverables, timeline and payment stages
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Verbal promises only
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Past work</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Can show completed projects and explain them
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Cannot show real work
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Communication
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Responds clearly and keeps you informed
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Hard to reach or vague with answers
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
                Match the Architect to Your Project
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Your project
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        What matters most in the architect
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Compact family house on a small plot
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Efficient planning, light and ventilation, storage,
                        budget control
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Large bungalow or villa
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Spatial design, outdoor planning, material quality,
                        detailing
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Extra floor or renovation
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Understanding of existing structure, safety, minimal
                        disruption
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Shop or showroom
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Frontage, customer flow, display, storage and visibility
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Office or commercial building
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Efficient layouts, services planning, parking and
                        approvals
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Hostel, school or hotel
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Safety, circulation, repeat room design, regulations
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Investment or rental building
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Cost efficiency, unit layouts, resale and rental appeal
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        First-time builder
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Clear explanation, step-by-step guidance, written scope
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What to Check in an Architect&apos;s Portfolio
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Similar projects:</strong> Have they designed
                  something like yours?
                </li>
                <li>
                  <strong>Real completed buildings:</strong> Photos and details
                  of finished work, not just renders.
                </li>
                <li>
                  <strong>Plans as well as pictures:</strong> Floor plans show
                  how well the space works.
                </li>
                <li>
                  <strong>Variety and understanding:</strong> Different plot
                  sizes, budgets and styles.
                </li>
                <li>
                  <strong>Details and finishing:</strong> Neat junctions, good
                  light and clean lines.
                </li>
                <li>
                  <strong>Client experience:</strong> Willingness to explain how
                  the project went.
                </li>
                <li>
                  <strong>Budget and timeline awareness:</strong> Whether work
                  was delivered with clear communication.
                </li>
                <li>
                  <strong>Their role in the project:</strong> Design only, or
                  design plus coordination and construction.
                </li>
              </ul>
              <p className="mt-3">
                A project gallery or blog on the provider&apos;s website is a
                helpful starting point to review completed work.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Questions to Ask Before You Hire
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>How will you study my plot and understand my requirements?</li>
                <li>Can you show me completed projects similar to mine?</li>
                <li>
                  Who will actually work on my project, and who will I speak to?
                </li>
                <li>
                  What exactly is included: concept, approval drawings, working
                  drawings, 3D views, site visits?
                </li>
                <li>
                  How do you coordinate with structural and services engineers?
                </li>
                <li>
                  How do you handle approvals, and what do you need from me?
                </li>
                <li>How do you keep the design within my budget?</li>
                <li>
                  How many revisions are included, and what happens after that?
                </li>
                <li>What is the timeline for each stage?</li>
                <li>
                  How are fees and payments structured, and what are they linked
                  to?
                </li>
                <li>
                  Do you also offer construction or can you coordinate with a
                  builder?
                </li>
                <li>Who do I contact when the project is underway?</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Red Flags to Watch For
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>A final price or design promised without seeing the plot.</li>
                <li>
                  No questions about your needs, only a standard template.
                </li>
                <li>No written scope, timeline or payment stages.</li>
                <li>Unrealistic promises about approvals or timelines.</li>
                <li>Refusal to show completed work or explain past projects.</li>
                <li>Pressure to sign quickly or pay a large amount upfront.</li>
                <li>Vague answers about who will design, draw and supervise.</li>
                <li>Ignoring structure, services and budget.</li>
                <li>Poor communication from the first meeting.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Architect Only vs Design-Build Company
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Aspect
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Standalone architect
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Design-build company like MTBOSS
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Main role</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Designs and guides
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Designs and builds
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Coordination
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        You hire and manage the builder
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Design and construction handled by one team
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Accountability
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Shared between architect and contractor
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Single point of responsibility
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Cost clarity
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Estimate from design, construction quoted separately
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Design and construction cost planned together
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Flexibility
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Independent design review of the builder
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Integrated, but you should still review scope and
                        specifications
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Best for</td>
                      <td className="border border-gray-200 px-4 py-3">
                        Owners who want separate design and execution
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Owners who want one team from plan to handover
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="mt-3">
                Neither option is automatically better. Choose the one that
                suits how much coordination you want to handle yourself.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How Fees and Costs Are Usually Structured
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Fixed fee:</strong> A set amount for a defined scope.
                </li>
                <li>
                  <strong>Percentage of project cost:</strong> A share of the
                  construction value.
                </li>
                <li>
                  <strong>Area-based fee:</strong> Calculated on the built-up
                  area.
                </li>
                <li>
                  <strong>Stage-wise payments:</strong> Fees linked to stages
                  such as concept, approval drawings and working drawings.
                </li>
                <li>
                  <strong>Construction included:</strong> Design and
                  construction in one agreement, with an itemised estimate.
                </li>
              </ul>
              <p className="mt-3">
                Whichever method is used, ask for it to be written clearly, with
                the scope, stages, exclusions and what happens if the scope
                changes.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What a Good Architect Agreement Should Cover
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Scope of services:</strong> What is included and what
                  is not.
                </li>
                <li>
                  <strong>Deliverables:</strong> Concept layouts, 3D views,
                  approval drawings, working drawings and details.
                </li>
                <li>
                  <strong>Timeline:</strong> Expected duration for each stage.
                </li>
                <li>
                  <strong>Fees and payment stages:</strong> Amounts or method
                  and linked milestones.
                </li>
                <li>
                  <strong>Revisions:</strong> How many are included and how
                  extra changes are handled.
                </li>
                <li>
                  <strong>Responsibilities:</strong> What you provide and what
                  the architect provides.
                </li>
                <li>
                  <strong>Coordination:</strong> Role with structural and
                  services consultants.
                </li>
                <li>
                  <strong>Site visits:</strong> Whether they are included and
                  how often.
                </li>
                <li>
                  <strong>Changes and delays:</strong> How they are handled.
                </li>
                <li>
                  <strong>Contact and communication:</strong> Who you deal with
                  and how.
                </li>
              </ul>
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
                Meerut Planning Notes for Choosing an Architect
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
                <li>
                  <strong>Meerut enquiries:</strong> Meerut clients can reach
                  MTBOSS by phone, WhatsApp or the website, and the team
                  confirms project arrangements after discussion.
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
                Common Mistakes When Choosing an Architect
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Choosing only on the lowest fee or the biggest name.</li>
                <li>
                  Judging only by pretty images, without checking plans and
                  completed work.
                </li>
                <li>Skipping a discussion of budget and approvals.</li>
                <li>
                  Not asking who will actually design and supervise the project.
                </li>
                <li>
                  Starting construction before the design and approvals are
                  settled.
                </li>
                <li>Ignoring orientation, light and ventilation.</li>
                <li>
                  Treating structure, electrical and plumbing as afterthoughts.
                </li>
                <li>Not putting scope, timeline and payments in writing.</li>
                <li>Changing the design after the structure is built.</li>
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
                  renovation or extra floors.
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
                Why Consider MTBOSS as Your Architect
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
              <p className="mb-3">
                Compare, ask questions and decide with clear information. Send
                your plot photos and details on WhatsApp or call today, and our
                team will guide you on the next step.
              </p>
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
                    href="mailto:inquiry@mtboss.in"
                    className="text-blue-600 underline"
                  >
                    inquiry@mtboss.in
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
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Frequently Asked Questions (FAQs)
              </h3>
              <ul className="list-disc list-inside space-y-4 ml-4">
                <li>
                  <strong>Q1. How do I choose the best architect for my project?</strong>
                  <br />
                  Look for one who listens, studies your plot, explains the
                  design, shows 3D views, coordinates with engineers,
                  understands approvals and puts scope, timeline and payments in
                  writing. Use the scorecard above.
                </li>
                <li>
                  <strong>Q2. Does MTBOSS provide architect services in Meerut?</strong>
                  <br />
                  MTBOSS Construction Private Limited is a Moradabad-based
                  architect, interior designer and construction company that
                  serves Moradabad and Bareilly. Meerut clients can contact the
                  team with their requirement, and the team will confirm
                  availability and arrangements after discussion.
                </li>
                <li>
                  <strong>Q3. Is a bigger name always a better architect?</strong>
                  <br />
                  Not necessarily. Fit with your project, communication,
                  experience in similar buildings and clarity of scope matter
                  more than size or reputation alone.
                </li>
                <li>
                  <strong>
                    Q4. Should I choose an architect or a design-build company?
                  </strong>
                  <br />
                  It depends on how much coordination you want to handle. A
                  design-build company offers design and construction through
                  one team, while a standalone architect leaves you to manage
                  the builder.
                </li>
                <li>
                  <strong>Q5. Will I see the design before work starts?</strong>
                  <br />
                  Yes. Layouts and designs are shared and refined with your
                  feedback, with 3D views before execution, and scope and
                  specifications are written down before work begins.
                </li>
                <li>
                  <strong>Q6. How are architect fees decided?</strong>
                  <br />
                  Through a fixed fee, a percentage of project cost, an
                  area-based rate or stage-wise payments, depending on the
                  project. Ask for the method and scope in writing.
                </li>
                <li>
                  <strong>
                    Q7. How much does an architect and building design cost in
                    Meerut?
                  </strong>
                  <br />
                  It depends on project type, size, scope of services,
                  complexity and approvals, so a clear figure is given after
                  discussion. Use the free Budget Calculator on the MTBOSS
                  website, or request a detailed quote.
                </li>
                <li>
                  <strong>Q8. How do I get started?</strong>
                  <br />
                  Call or WhatsApp +91 94584 10866, or use the quote option on
                  mtboss.in, and share your plot details, photos and
                  requirement.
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