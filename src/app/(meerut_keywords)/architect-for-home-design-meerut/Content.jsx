import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            How to Shape and Review Your Home Design Before Construction Starts
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section>
              <p>
                Most people judge a house design by looking at a 3D picture. The
                picture shows the front. It does not show whether the bedroom
                gets morning light, whether the kitchen smoke has a way out,
                whether the staircase leaves enough room in the living area or
                whether the bathroom floor will slope properly. Those details
                decide how a home feels for the next thirty years.
              </p>
              <p className="mt-3">
                So this page does not hand out a title. It explains how home
                design actually works, what to tell your architect, how to plan
                for Meerut&apos;s climate, how to think room by room and how to
                review a plan before you approve it. Use it with any architect in
                Meerut, including us. MTBOSS Construction Private Limited is an
                architect, interior designer and construction company serving
                Moradabad and Bareilly. Design, construction, waterproofing,
                repair and finishing can sit with one team, and we are glad to be
                measured against every point below.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Quick Answer: What Separates a Good Home Design Architect From a Poor One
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
                      <td className="border border-gray-200 px-4 py-3">First meeting</td>
                      <td className="border border-gray-200 px-4 py-3">Asks how your family lives, not what façade you want</td>
                      <td className="border border-gray-200 px-4 py-3">Opens with a catalogue of elevations</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Plot study</td>
                      <td className="border border-gray-200 px-4 py-3">Studies size, road side, orientation and neighbours</td>
                      <td className="border border-gray-200 px-4 py-3">Reuses a plan from another plot</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Layout</td>
                      <td className="border border-gray-200 px-4 py-3">Plans light, air, privacy and movement first</td>
                      <td className="border border-gray-200 px-4 py-3">Plans the façade first</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Options</td>
                      <td className="border border-gray-200 px-4 py-3">Shows more than one layout and explains each</td>
                      <td className="border border-gray-200 px-4 py-3">Shows one plan and asks for approval</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Explanation</td>
                      <td className="border border-gray-200 px-4 py-3">Walks you through every room and dimension</td>
                      <td className="border border-gray-200 px-4 py-3">Sends files with no explanation</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Budget</td>
                      <td className="border border-gray-200 px-4 py-3">Links design choices to cost</td>
                      <td className="border border-gray-200 px-4 py-3">Ignores your budget until later</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Written scope</td>
                      <td className="border border-gray-200 px-4 py-3">States drawings, stages, fees and timeline</td>
                      <td className="border border-gray-200 px-4 py-3">Verbal promises only</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Construction support</td>
                      <td className="border border-gray-200 px-4 py-3">Available for site questions</td>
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
                Many firms call themselves the best architect for home design. We
                would rather you judge us on evidence. The right architect for
                your home is one who:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Listens to how your family lives before drawing</li>
                <li>Explains the design in plain language</li>
                <li>Puts scope, fees and timeline in writing</li>
                <li>Plans light, air, privacy and storage, not only looks</li>
                <li>Respects your budget and is honest about costs</li>
                <li>Stays reachable through construction</li>
              </ul>
              <p className="mt-3">
                If MTBOSS meets these points for your home, we would be glad to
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
                How Home Design Actually Works: Five Stages
              </h3>
              <p className="mb-3">
                Knowing the stages helps you give feedback at the right time.
                Changes are cheap on paper and expensive on site.
              </p>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li><strong>Brief.</strong> You describe your family, routine, budget and plans. This is the most important stage, and the one most often rushed.</li>
                <li><strong>Concept.</strong> The architect proposes a layout idea: where rooms go, how the entrance, staircase and parking work. You react to it.</li>
                <li><strong>Development.</strong> The chosen layout is refined with exact room sizes, openings, elevation and staircase details.</li>
                <li><strong>Drawings.</strong> Approval drawings, working drawings and services layouts are prepared.</li>
                <li><strong>Review and freeze.</strong> You walk through the final plan room by room, then approve it. After this point, changes become costly.</li>
              </ol>
              <p className="mt-3">
                If an architect skips straight from the first call to a finished
                3D image, the brief and concept stages have been skipped, and you
                will pay for it later.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Your Family Brief: What to Tell Your Architect
              </h3>
              <p className="mb-3">
                The more specific your brief, the better your home. Think through
                these before the first meeting:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Who lives here?</strong> Ages, number of people, and whether elders need ground-floor rooms</li>
                <li><strong>Daily routine:</strong> Who cooks, how often guests come, who works or studies from home</li>
                <li><strong>Cooking habits:</strong> Heavy daily cooking or light cooking, and need for a separate or utility kitchen</li>
                <li><strong>Storage:</strong> What you own today and what you expect to buy</li>
                <li><strong>Privacy:</strong> Which rooms should not be visible from the entrance or the street</li>
                <li><strong>Vehicles:</strong> How many vehicles today, and how many in five years</li>
                <li><strong>Festivals and guests:</strong> How many people you host at once</li>
                <li><strong>Future:</strong> Will a child marry and stay? Will you rent a floor? Do you want a future floor?</li>
                <li><strong>Preferences:</strong> Vastu or other traditions, favourite styles and things you dislike in your current home</li>
                <li><strong>Budget and timeline:</strong> An honest range, with a reserve for changes</li>
              </ul>
              <p className="mt-3">
                A good architect asks these questions. If yours does not, ask
                yourself whether the design will fit you or just fit the plot.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Light, Air and Climate: Designing for Meerut
              </h3>
              <p className="mb-3">
                Meerut has hot summers, a monsoon season, cool winters and winter
                fog. A home that works with this climate needs less artificial
                light and cooling and stays more comfortable. Ask your architect
                how the plan handles each of these.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Orientation:</strong> Windows facing the strongest summer sun gain heat. Good planning uses shading and positions living areas to suit the plot.</li>
                <li><strong>Cross-ventilation:</strong> Rooms with openings on two sides keep air moving. A room with a single window on one wall relies on fans.</li>
                <li><strong>Courtyards and light wells:</strong> On narrow plots with shared side walls, an internal open space can bring daylight and air to inner rooms.</li>
                <li><strong>Shading:</strong> Sunshades, projections and a well-planned terrace reduce heat gain.</li>
                <li><strong>Roof and terrace:</strong> Proper slope, drainage and waterproofing prevent seepage in monsoon.</li>
                <li><strong>Kitchen and bathroom ventilation:</strong> Windows or exhaust positions that actually let smoke, steam and smell out.</li>
                <li><strong>Staircase position:</strong> A well-placed staircase can pull air and light through the house.</li>
              </ul>
              <p className="mt-3">
                You do not need technical terms. You need to see light and air on
                the plan, and ask where each room&apos;s daylight comes from.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Room-by-Room Design Thinking
              </h3>
              <p className="mb-2">
                <strong>Entrance and living room.</strong> The entrance should feel welcoming without exposing private rooms. The living area should handle both everyday use and guests, with a clear walking path and enough wall space for furniture.
              </p>
              <p className="mb-2">
                <strong>Dining.</strong> Place dining between the living area and the kitchen, with easy serving and a washbasin nearby.
              </p>
              <p className="mb-2">
                <strong>Kitchen.</strong> The three key points are stove, sink and fridge. Plan counter length, storage, ventilation and a nearby utility or wash area. Poor kitchen planning is the most common regret in Indian homes.
              </p>
              <p className="mb-2">
                <strong>Bedrooms.</strong> Check bed position, wardrobe wall, window position and attached bathroom door swing. A bedroom that looks large but has no wall for a bed is badly planned.
              </p>
              <p className="mb-2">
                <strong>Elders&apos; room.</strong> Prefer a ground-floor or easily reached room with non-slip flooring, good lighting and a nearby bathroom.
              </p>
              <p className="mb-2">
                <strong>Children&apos;s rooms and study.</strong> Natural light, storage and the flexibility to change use over the years.
              </p>
              <p className="mb-2">
                <strong>Bathrooms.</strong> Door position, ventilation, slope, wet and dry separation and waterproofing matter more than fittings.
              </p>
              <p className="mb-2">
                <strong>Pooja room.</strong> A small, calm space with ventilation, storage and a sensible position.
              </p>
              <p className="mb-2">
                <strong>Staircase.</strong> It should not consume the best part of the living area. Check headroom, width and landing.
              </p>
              <p className="mb-2">
                <strong>Parking and terrace.</strong> Plan vehicle turning, gate width, terrace access, water tank position and drying space.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How to Review Your House Plan: A 12-Point Checklist
              </h3>
              <p className="mb-3">
                Before you approve any plan, sit with the drawing and a pencil.
                Check these:
              </p>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li>Does every room get daylight and fresh air? Ask where each window or opening is.</li>
                <li>Can you place furniture? Draw a bed, sofa and dining table to scale in each room.</li>
                <li>Is the entrance private enough? Stand at the gate and imagine what is visible.</li>
                <li>Is the kitchen practical? Walk through cooking in your mind: fridge, prep, stove, serving.</li>
                <li>Are bathroom doors positioned sensibly? Avoid doors that open directly onto the dining or living area.</li>
                <li>Are corridors short? Long corridors waste area.</li>
                <li>Is there enough storage? Wardrobes, kitchen cabinets, shoe space, store room.</li>
                <li>Can elders reach their room easily? Check steps, stairs and bathroom access.</li>
                <li>Is the staircase comfortable? Width, rise, landing and headroom.</li>
                <li>Is parking realistic? Gate width, turning space and number of vehicles.</li>
                <li>Is there room to grow? Check future-floor provisions and service routes.</li>
                <li>Are dimensions and areas clear? Every room should show its size, and the total should match what you were told.</li>
              </ol>
              <p className="mt-3">
                Do this slowly, with family members. Ask the architect to explain
                anything unclear. A good architect welcomes this review.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The 10-Point Checklist for Choosing an Architect for Home Design in Meerut
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900">1. Do They Ask About Your Family First?</h4>
                  <p>
                    A young couple, a family with children and a joint family
                    with elders need different homes.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We start with your family brief and budget, before any drawing begins.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">2. Do They Study the Plot Properly?</h4>
                  <p>
                    Size, shape, road side, orientation, slope, neighbouring
                    buildings and drainage all matter.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We ask for plot details, photos and a location pin first, then plan a site visit within the arrangements confirmed for Meerut.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">3. Do They Plan Light and Air Before the Façade?</h4>
                  <p>A good-looking house that needs lights and fans all day is badly planned.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We plan daylight, cross-ventilation and privacy first, then the elevation.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">4. Do They Show Options and Explain Them?</h4>
                  <p>
                    Ask whether you will see more than one idea and have each one
                    explained.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We share layout ideas for your feedback and agree revision rounds in writing.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">5. Do They Walk You Through the Final Plan?</h4>
                  <p>
                    You should understand every room, dimension and opening
                    before approving.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We review the plan with you room by room before it is frozen.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">6. Do They Explain Approvals Honestly?</h4>
                  <p>
                    Building plan approval and other local requirements apply to
                    most projects. Rules change, so confirm the current position
                    with the relevant authority.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We explain which approvals are likely to apply and plan the layout with them in mind. Final requirements are confirmed with the relevant authorities.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">7. Do They Link Design to Budget?</h4>
                  <p>Size, shape, floors, finishes and structure all affect cost.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We discuss your budget at the start and explain where to invest and where to save. You can try our free Budget Calculator at{" "}
                    <a href="https://www.mtboss.in/calculator" className="text-blue-600 underline">
                      https://www.mtboss.in/calculator
                    </a>
                    .
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">8. Is the Scope in Writing?</h4>
                  <p>
                    A written proposal should state drawings, stages, fees,
                    timeline and exclusions.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> Scope, stages, deliverables, fees and timeline are written down before work begins.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">9. Do They Stay Involved During Construction?</h4>
                  <p>
                    Site questions come up daily. An architect who stays
                    available protects your design.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> As an architecture and construction company, we can stay with the project from design through execution, as agreed in your written scope.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">10. Can They Show Completed Work?</h4>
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
                <li>A design promised without seeing the plot</li>
                <li>The same plan offered to every client</li>
                <li>Promises of &quot;guaranteed approval&quot;</li>
                <li>Only a 3D image offered as the &quot;full design&quot;</li>
                <li>No written scope, stages or timeline</li>
                <li>No questions about your family or budget</li>
                <li>Pressure to sign today for a &quot;special offer&quot;</li>
                <li>Refusal to explain the plan room by room</li>
                <li>No clear answer on who prepares structural drawings</li>
                <li>Silence once the drawings are handed over</li>
              </ul>
              <p className="mt-3">
                If you notice two or more of these, get another opinion.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How Design Choices Change Your Budget
              </h3>
              <p className="mb-3">
                Design is the cheapest place to save money, because nothing is
                built yet. Ask your architect how each choice affects cost:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Simple shapes cost less.</strong> Regular rectangles are cheaper to build than many projections, curves and level changes.</li>
                <li><strong>More floors, more structure.</strong> Height adds columns, staircases and scaffolding cost.</li>
                <li><strong>Large spans cost more.</strong> Wide, column-free rooms need heavier beams.</li>
                <li><strong>Elevation details add up.</strong> Cladding, projections and decorative elements can be a large share of cost.</li>
                <li><strong>Wet areas stack well.</strong> Placing bathrooms and kitchens above one another reduces plumbing length.</li>
                <li><strong>Windows and doors.</strong> Size, material and number all matter.</li>
                <li><strong>Finishes.</strong> Flooring, tiles, paint and fittings vary widely in price.</li>
                <li><strong>Future provisions.</strong> A little extra in the foundation and staircase for a future floor costs far less than rebuilding later.</li>
              </ul>
              <p className="mt-3">
                A good architect does not just ask for your budget. They show you
                where it goes.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Choosing a Home Elevation Style
              </h3>
              <p className="mb-3">
                Elevation is the face of your house, and tastes differ. A
                sensible approach:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Contemporary and simple:</strong> Clean lines, balanced openings and a few well-chosen materials. Usually cost-effective and easy to maintain.</li>
                <li><strong>Classic:</strong> Columns, mouldings and traditional details. Needs careful proportion and upkeep.</li>
                <li><strong>Mixed or Indo-modern:</strong> Traditional features with simple lines. Popular because it feels familiar and fresh together.</li>
                <li><strong>Duplex-style or multi-level:</strong> Stepped fronts and terraces. Needs careful waterproofing and drainage.</li>
              </ul>
              <p className="mt-3">
                Whatever the style, ask about the material&apos;s maintenance,
                how it handles dust and rain and how it looks after a few years.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How to Compare Architect Proposals Properly
              </h3>
              <p className="mb-3">
                Two proposals can look very different because they include
                different things. Compare:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Drawings included:</strong> Concept, floor plans, elevations, approval, working, structural, services</li>
                <li><strong>Options and revisions:</strong> How many layout ideas and rounds of changes</li>
                <li><strong>Approval support:</strong> What help is offered</li>
                <li><strong>Site visits:</strong> How many, and at which stages</li>
                <li><strong>Construction involvement:</strong> Design only, or supervision as well</li>
                <li><strong>Interior and elevation scope:</strong> Included or separate</li>
                <li><strong>Timeline:</strong> When each stage is delivered</li>
                <li><strong>Fees and payment schedule:</strong> The total and when each part is due</li>
                <li><strong>Exclusions:</strong> What is not covered</li>
              </ul>
              <p className="mt-3">
                The lowest fee is not always the lowest cost. A weak design costs
                far more in rework and wasted space than any saving on fees.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Our Home Design and Related Services
              </h3>
              <p className="mb-3">
                Share your project with the team to confirm scope and
                arrangements for Meerut.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Concept and feasibility:</strong> Understanding your plot, family and budget</li>
                <li><strong>House planning:</strong> Floor plans for independent houses, duplexes and multi-storey family homes</li>
                <li><strong>Building elevation:</strong> A front that suits your taste and neighbourhood</li>
                <li><strong>Drawings:</strong> Approval, working and services drawings</li>
                <li><strong>Interior design:</strong> Kitchen, wardrobes, ceilings and finishes planned along with the building</li>
                <li><strong>Construction:</strong> Building contractor services, from grey structure to full turnkey, as agreed</li>
                <li><strong>Extension and renovation:</strong> Adding floors or rooms and updating older homes</li>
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
                Our Process: Simple and Transparent
              </h3>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li><strong>Step 1: Contact us.</strong> Call, WhatsApp or use the &quot;Get a Construction Quote&quot; option on our website.</li>
                <li><strong>Step 2: Share your details.</strong> Plot size, location, photos, budget range and timeline.</li>
                <li><strong>Step 3: Family brief and site visit.</strong> We discuss how you live and study the plot within the arrangements confirmed for Meerut.</li>
                <li><strong>Step 4: Written proposal.</strong> Scope, drawings, stages, fees and timeline in writing.</li>
                <li><strong>Step 5: Concept layouts.</strong> Plan options for your review and feedback.</li>
                <li><strong>Step 6: Development and review.</strong> Final plan and elevation, reviewed with you room by room.</li>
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
                      <td className="border border-gray-200 px-4 py-3">Owners still deciding on plot, size or budget</td>
                      <td className="border border-gray-200 px-4 py-3">Discussion, site study and recommendation</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">House plan and elevation</td>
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
                      <td className="border border-gray-200 px-4 py-3">Existing homes</td>
                      <td className="border border-gray-200 px-4 py-3">Adding floors, layout changes and upgrades</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Waterproofing and repair</td>
                      <td className="border border-gray-200 px-4 py-3">Homes with leaks or cracks</td>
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
              <p className="mb-3">The cost of home design and construction depends on:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Plot size and built-up area</li>
                <li>Number of floors</li>
                <li>Design complexity and elevation</li>
                <li>Scope of drawings and services</li>
                <li>Whether interiors are included</li>
                <li>Quality of materials and finishes</li>
                <li>Structural and soil conditions</li>
                <li>Whether construction is included</li>
                <li>Timeline and site conditions</li>
              </ul>
              <p className="mt-3">
                An accurate figure needs your plot details, a brief and a written
                proposal. Be careful with fees quoted without seeing the plot and
                with very low prices that skip drawings or site visits. To begin
                planning, use the free MTBOSS Budget Calculator at{" "}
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
                Where Home Design Goes Wrong
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Choosing the façade before the layout</li>
                <li>Copying a neighbour&apos;s plan for a different plot</li>
                <li>Rooms with no daylight or cross-ventilation</li>
                <li>A staircase that takes over the living area</li>
                <li>Too many rooms on a small plot</li>
                <li>Not planning storage</li>
                <li>Ignoring terrace slope and waterproofing</li>
                <li>Changing the plan after the slab is cast</li>
                <li>Not planning for a future floor</li>
              </ul>
              <p className="mt-3">
                A careful architect spots these early. Good planning usually
                costs far less than fixing mistakes on site.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What You Can Do to Prepare
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Plot documents, size and location pin</li>
                <li>A budget range, with some reserve</li>
                <li>Number of floors and rooms you need</li>
                <li>Details of family members, including elders and children</li>
                <li>Your Vastu or other preferences, if any</li>
                <li>Reference photos of homes you like and dislike</li>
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
                <li><strong>Before buying a plot.</strong> An architect can tell you what the plot can support.</li>
                <li><strong>Before finalising your budget.</strong> Early advice shapes realistic expectations.</li>
                <li><strong>Before any construction starts.</strong> Design first, build second.</li>
                <li><strong>Before the monsoon.</strong> Plan the schedule so key work is not caught in heavy rain.</li>
                <li><strong>When thinking of an extra floor.</strong> Structural checks should come first.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Why Owners Consider MTBOSS for Home Design
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Family first, design second.</strong> We start with how you live and what you can spend.</li>
                <li><strong>Room-by-room review.</strong> We walk you through the plan before it is frozen.</li>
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
                Mistakes People Make When Choosing an Architect for Home Design
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Choosing only on the lowest fee</li>
                <li>Approving a plan after seeing only a 3D image</li>
                <li>Not sharing the family brief or budget</li>
                <li>Not reviewing the plan room by room</li>
                <li>Ignoring light, ventilation and privacy</li>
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
                <li>Will you visit my plot before designing?</li>
                <li>How many layout options will I see?</li>
                <li>Will you walk me through the final plan room by room?</li>
                <li>How will you handle light, ventilation and privacy on my plot?</li>
                <li>Which drawings will I receive, and at which stages?</li>
                <li>Who prepares the structural drawings?</li>
                <li>What help will you give with approvals?</li>
                <li>Will you stay involved during construction?</li>
                <li>What are your fees, payment stages and exclusions?</li>
                <li>Can I see completed homes?</li>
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
                <li>Number of floors and rooms needed</li>
                <li>Family details and any special needs</li>
                <li>Your budget range and timeline</li>
                <li>Reference photos of homes you like</li>
                <li>Any drawings or quotes you already have</li>
              </ul>
              <p className="mt-3">
                Do not worry if you do not have everything. Share what you have,
                and we will guide you on the rest.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Contact MTBOSS: Architect for Home Design in Meerut
              </h3>
              <p className="mb-3">
                Planning a new home, an extension or a renovation, or want a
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
                If you want an architect for your home design in Meerut who
                studies your plot, explains every room and puts everything in
                writing, MTBOSS invites you to contact the team and judge us on
                the checklist above.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Frequently Asked Questions (FAQs)
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900">1. How do I choose an architect for home design in Meerut?</h4>
                  <p>
                    Look for an architect who asks about your family first,
                    studies the plot, plans light and ventilation before the
                    façade, shows options, explains the plan room by room and
                    gives a written scope. Use the checklist on this page to
                    compare firms.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">2. Is MTBOSS the best architect for home design in Meerut?</h4>
                  <p>
                    We would rather you judge us than take our word for it.
                    MTBOSS offers architecture, interior, elevation and
                    construction services, and we are happy to be measured
                    against the ten points above. Compare our proposal with
                    others and choose the one that fits your home.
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
                  <h4 className="font-semibold text-gray-900">4. How do I know if a house plan is good?</h4>
                  <p>
                    Check that every room gets light and air, furniture fits, the
                    kitchen is practical, the staircase is comfortable, storage
                    is enough and parking is realistic. Use the 12-point review
                    checklist on this page.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">5. Can I change the plan after approval?</h4>
                  <p>
                    Changes are easiest before construction. After the slab is
                    cast, they become costly, so review the plan carefully before
                    freezing it.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">6. Can you plan for Vastu preferences?</h4>
                  <p>
                    Yes. Tell us your preferences at the start, and we will plan
                    around them and explain the practical trade-offs for your
                    plot.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">7. Can you design a home for a small plot?</h4>
                  <p>
                    Yes. Small plots need careful planning of light, ventilation,
                    staircase and storage. Share your plot size and we will tell
                    you what is realistic.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">8. Can MTBOSS handle design and construction together?</h4>
                  <p>
                    Yes. We offer architecture, interior, building elevation and
                    building contractor services, so one team can take your home
                    from concept to completion, as agreed in your written scope.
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