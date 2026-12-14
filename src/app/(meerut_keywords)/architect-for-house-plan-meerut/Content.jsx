import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            How to Get a Plan That Fits Your Plot and Your Family
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section>
              <p>
                A house plan is the most valuable piece of paper in your
                construction project. Every wall, door, window, pipe and column
                follows it. A good plan saves money, gives you light and air and
                makes daily life easy. A weak plan shows up later as a dark
                bedroom, a cramped kitchen or a staircase in the wrong place, and
                by then the slab is already cast.
              </p>
              <p className="mt-3">
                So this page does not hand out a title. It explains what a house
                plan really is, the difference between a ready-made and a custom
                plan, how plot size shapes the layout, what the area terms mean,
                how the approval map fits in, how to read a plan and which
                warning signs to watch for. Use it with any architect in Meerut,
                including us. MTBOSS Construction Private Limited is an
                architect, interior designer and construction company serving
                Moradabad and Bareilly. Design, construction, waterproofing,
                repair and finishing can sit with one team, and we are glad to be
                measured against every point below.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Quick Answer: What Separates a Good House Plan Architect From a Poor One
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
                      <td className="border border-gray-200 px-4 py-3">Starting point</td>
                      <td className="border border-gray-200 px-4 py-3">Asks about your family, budget and plot</td>
                      <td className="border border-gray-200 px-4 py-3">Sells a plan before seeing the plot</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Plot study</td>
                      <td className="border border-gray-200 px-4 py-3">Checks size, shape, road side and neighbours</td>
                      <td className="border border-gray-200 px-4 py-3">Reuses a plan from another plot</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Options</td>
                      <td className="border border-gray-200 px-4 py-3">Shows more than one layout and explains each</td>
                      <td className="border border-gray-200 px-4 py-3">Shows one plan and asks you to approve</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Dimensions</td>
                      <td className="border border-gray-200 px-4 py-3">Marks every room size and total areas clearly</td>
                      <td className="border border-gray-200 px-4 py-3">Gives a picture without measurements</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Light and air</td>
                      <td className="border border-gray-200 px-4 py-3">Shows where each room&apos;s daylight comes from</td>
                      <td className="border border-gray-200 px-4 py-3">Ignores windows until later</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Approvals</td>
                      <td className="border border-gray-200 px-4 py-3">Explains what is likely to be needed</td>
                      <td className="border border-gray-200 px-4 py-3">&quot;Approval is guaranteed&quot;</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Written scope</td>
                      <td className="border border-gray-200 px-4 py-3">Lists drawings, stages, fees and timeline</td>
                      <td className="border border-gray-200 px-4 py-3">Verbal promises only</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">After the plan</td>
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
                Many firms call themselves the best architect for house plans. We
                would rather you judge us on evidence. The right architect for
                your plan is one who:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Listens to how your family lives before drawing</li>
                <li>Explains the plan in plain language</li>
                <li>Puts scope, fees and timeline in writing</li>
                <li>Plans light, air, privacy and storage, not only appearance</li>
                <li>Respects your budget and is honest about costs</li>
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
                What Exactly Is a House Plan?
              </h3>
              <p className="mb-3">
                People use &quot;house plan&quot; to mean different things. Be
                clear which one you are buying.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Floor plan:</strong> A top-down view of each floor showing rooms, walls, doors, windows and sizes. This is the heart of the plan.</li>
                <li><strong>Elevation:</strong> The outside view of the house, showing how it looks from the front and sides.</li>
                <li><strong>Section:</strong> A cut-through view showing floor heights, staircase and roof levels.</li>
                <li><strong>Approval map:</strong> The set of drawings submitted to the local authority, in the format it requires.</li>
                <li><strong>Working drawings:</strong> Detailed drawings used on site, such as door and window schedules, bathroom and kitchen details and staircase details.</li>
                <li><strong>Structural drawings:</strong> Foundation, column, beam and slab details prepared by a structural designer.</li>
                <li><strong>Electrical and plumbing layouts:</strong> Positions of points, pipes and fixtures.</li>
              </ul>
              <p className="mt-3">
                A &quot;house plan&quot; that is only a floor plan is a starting
                point, not a finished package. Ask your architect to list
                exactly which of these you will receive.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Ready-Made Plan or Custom Plan?
              </h3>
              <p className="mb-3">
                Online catalogues and neighbours&apos; plans are tempting. Here is
                an honest comparison.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Ready-made plans</strong> are quick and cheap. They work only if your plot size, shape, road side, orientation and needs happen to match. Often they do not, and adjusting them leads to compromises: windows facing a neighbour&apos;s wall, a staircase in the wrong place or a kitchen that gets no ventilation.</li>
                <li><strong>Custom plans</strong> are drawn for your plot, family and budget. They take more time and cost more, but they use the plot properly and fit how you actually live.</li>
                <li><strong>A middle path</strong> is to use a reference plan you like as an input to the brief. A good architect studies it, understands what you like about it and adapts the idea to your plot instead of copying it.</li>
              </ul>
              <p className="mt-3">
                If you are choosing a ready-made plan, have an architect check it
                against your plot before you pay or build.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Area Terms You Must Understand
              </h3>
              <p className="mb-3">
                Confusion over area causes many arguments between owners and
                builders. Ask your architect to define these on your drawing.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Plot area:</strong> The total land area you own.</li>
                <li><strong>Built-up area:</strong> The total constructed area on all floors, including walls, balconies and staircases.</li>
                <li><strong>Carpet area:</strong> The usable floor area inside rooms, excluding wall thickness.</li>
                <li><strong>Ground coverage:</strong> The share of the plot covered by the building at ground level.</li>
                <li><strong>Setbacks:</strong> Open space the authority requires between the building and the plot boundaries.</li>
                <li><strong>FAR or FSI:</strong> The permitted ratio of total built-up area to plot area.</li>
              </ul>
              <p className="mt-3">
                Setback and FAR rules differ by area and can change. Confirm the
                current requirements for your plot with the relevant authorities.
                A responsible architect explains how these rules are likely to
                affect your plan and does not promise more area than the rules
                may allow.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Planning by Plot Size: What Usually Matters
              </h3>
              <p className="mb-3">
                We do not give fixed plans here, because every plot differs. We
                can tell you what generally matters at each scale.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Small plots.</strong> Every foot counts. Priorities are efficient room sizes, a compact staircase, a light well or small courtyard for air, enough storage and a practical kitchen. Side-wall plots receive light only from front and back, so ventilation must be designed in.</li>
                <li><strong>Medium plots.</strong> More freedom, but more temptation to add rooms until none feels spacious. Prioritise a good living-dining flow, proper parking and a well-placed staircase.</li>
                <li><strong>Large plots.</strong> Room for gardens, separate entrances, multiple living areas and expansion. Landscape, drainage and the link between floors need careful thought.</li>
                <li><strong>Corner plots.</strong> Two road sides bring light and visibility but also noise and privacy concerns. Entrance position and boundary treatment matter.</li>
                <li><strong>Irregular plots.</strong> Odd shapes can still give good homes if the plan follows the shape instead of fighting it.</li>
                <li><strong>Narrow, deep plots.</strong> These need internal light and air and careful corridor planning to avoid dark middle rooms.</li>
              </ul>
              <p className="mt-3">
                Send us your plot size and shape, and we will tell you honestly
                what is realistic.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How Many Rooms Fit? Think in Terms of Quality
              </h3>
              <p className="mb-3">
                Owners often ask how many bedrooms they can fit. A better
                question is how many rooms the plot can hold while keeping each
                one comfortable.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>A crowded plan with five small bedrooms is often worse than a calm plan with three good ones.</li>
                <li>Each bedroom needs a wall for the bed, a wall or niche for the wardrobe and a window.</li>
                <li>Kitchens need counter length, storage and ventilation, not only floor area.</li>
                <li>Living areas need space for seating and a clear walking path.</li>
                <li>Staircases and corridors take area, so ask how much of the built-up area they use.</li>
              </ul>
              <p className="mt-3">
                Ask your architect to show furniture on the plan. A plan with
                furniture drawn to scale tells you far more than empty rooms.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The 10-Point Checklist for Choosing an Architect for House Plan in Meerut
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900">1. Do They Ask About Your Family and Budget First?</h4>
                  <p>
                    A young couple, a family with children and a joint family
                    with elders need different plans.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We start with your family brief and budget, before any drawing begins.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">2. Do They Study Your Plot?</h4>
                  <p>
                    Size, shape, road side, orientation, slope, neighbouring
                    buildings and drainage all shape the plan.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We ask for plot details, photos and a location pin first, then plan a site visit within the arrangements confirmed for Meerut.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">3. Do They Show More Than One Option?</h4>
                  <p>Seeing two layouts side by side helps you decide with confidence.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We share layout ideas for your feedback and agree revision rounds in writing.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">4. Are Dimensions and Areas Clearly Marked?</h4>
                  <p>
                    Every room should show its size, and areas should be defined
                    in plain terms.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> Plans carry room sizes, and we explain plot, built-up and carpet area on your drawing.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">5. Do They Plan Light, Air and Privacy?</h4>
                  <p>Ask where each room&apos;s daylight and ventilation come from.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We plan daylight, cross-ventilation and privacy as part of the layout, not as an afterthought.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">6. Do They Plan Storage and Furniture?</h4>
                  <p>A plan that ignores furniture and storage creates clutter on day one.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We check that beds, wardrobes, sofas and kitchen units fit before the plan is frozen.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">7. Do They Explain Approvals Honestly?</h4>
                  <p>
                    Building plan approval and other local requirements apply to
                    most projects. Rules change, so confirm the current position
                    with the relevant authority.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We explain which approvals and documents are likely to apply and plan the layout with them in mind. Final requirements are confirmed with the relevant authorities.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">8. Is the Scope in Writing?</h4>
                  <p>
                    A written proposal should state drawings, stages, fees,
                    timeline and exclusions.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> Scope, stages, deliverables, fees and timeline are written down before work begins. You can try our free Budget Calculator at{" "}
                    <a href="https://www.mtboss.in/calculator" className="text-blue-600 underline">
                      https://www.mtboss.in/calculator
                    </a>
                    .
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">9. Do They Stay Involved During Construction?</h4>
                  <p>
                    Site questions come up daily. An architect who stays
                    available protects your plan.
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
                <li>A plan or fee promised without seeing the plot</li>
                <li>The same plan offered to every client</li>
                <li>Promises of &quot;guaranteed approval&quot; or &quot;maximum area for sure&quot;</li>
                <li>Only a picture offered, with no dimensions</li>
                <li>Only a floor plan offered as the &quot;complete package&quot;</li>
                <li>No written scope, stages or timeline</li>
                <li>No questions about your family or budget</li>
                <li>Pressure to sign today for a &quot;special offer&quot;</li>
                <li>No clear answer on who prepares structural drawings</li>
                <li>Silence once the plan is handed over</li>
              </ul>
              <p className="mt-3">
                If you notice two or more of these, get another opinion.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                From Plan to Approval Map: How It Fits Together
              </h3>
              <p className="mb-3">
                Your plan and your approval map are related but not identical.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Concept plan:</strong> You and the architect agree the layout.</li>
                <li><strong>Check against rules:</strong> The architect checks setbacks, coverage, height and other local requirements as they are currently understood.</li>
                <li><strong>Approval drawings:</strong> The plan is drawn in the format the authority requires, with the documents it asks for.</li>
                <li><strong>Submission and follow-up:</strong> Submission, queries and follow-up are handled as agreed in your scope. Timelines depend on the authority.</li>
                <li><strong>Working drawings:</strong> Once the layout is settled, detailed drawings for site use are prepared.</li>
              </ul>
              <p className="mt-3">
                Ask your architect who handles submission, what documents you
                must provide, what is included in the fee and what is not. We
                explain these points in writing, and final requirements are
                confirmed with the relevant authorities.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How to Read Your Floor Plan in Ten Minutes
              </h3>
              <p className="mb-3">You do not need technical training. Look for these:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Walls:</strong> Thick lines are walls. Check that rooms are the sizes you expect.</li>
                <li><strong>Doors and windows:</strong> Arcs show door swings, and thin lines in walls show windows. Check that doors do not clash with furniture or each other.</li>
                <li><strong>Dimensions:</strong> Numbers along rooms and walls give sizes. Ask about anything that looks too small.</li>
                <li><strong>North arrow:</strong> Shows orientation. Ask how the sun falls on each room.</li>
                <li><strong>Staircase:</strong> Check its position, width and landing.</li>
                <li><strong>Wet areas:</strong> Kitchen and bathrooms should have ventilation and sensible door positions.</li>
                <li><strong>Furniture:</strong> Draw or ask for furniture to scale in each room.</li>
                <li><strong>Terrace and parking:</strong> Check access, tank position and gate width.</li>
              </ul>
              <p className="mt-3">
                Walk through the plan in your mind from the gate: entrance,
                living, dining, kitchen, bedrooms, bathrooms, stairs. If any step
                feels awkward on paper, it will feel awkward in the house.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Plan Mistakes We See Again and Again
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Bedrooms with no wall for the bed</li>
                <li>A kitchen with no window or exhaust position</li>
                <li>Bathroom doors opening onto the dining or living area</li>
                <li>A staircase that eats the living room</li>
                <li>Dark middle rooms on narrow plots</li>
                <li>Long corridors that waste area</li>
                <li>No storage or store room</li>
                <li>Windows facing a neighbour&apos;s wall</li>
                <li>Terrace slope and drainage ignored</li>
                <li>No provision for a future floor</li>
              </ul>
              <p className="mt-3">
                A careful architect spots these on paper. Fixing them on site is
                expensive.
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
                The lowest fee is not always the lowest cost. A weak plan costs
                far more in rework and wasted space than any saving on fees.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Our House Plan and Related Services
              </h3>
              <p className="mb-3">
                Share your project with the team to confirm scope and
                arrangements for Meerut.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Concept and feasibility:</strong> Understanding your plot, family and budget</li>
                <li><strong>House planning:</strong> Floor plans for independent houses, duplexes and multi-storey family homes</li>
                <li><strong>Plan review:</strong> A second opinion on a plan you already have</li>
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
                House Planning in Meerut: What to Think About
              </h3>
              <p className="mb-3">
                Meerut is a large city in western Uttar Pradesh, close to the
                Delhi–NCR region, with older neighbourhoods and newer residential
                colonies. Plot sizes, road widths and neighbouring buildings vary
                widely.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Family size:</strong> Many homes house three generations, which affects room count, storage and floor planning</li>
                <li><strong>Climate:</strong> Hot summers, winter fog and the monsoon affect orientation, shading, ventilation and waterproofing</li>
                <li><strong>Parking:</strong> Plan for more vehicles than you own today</li>
                <li><strong>Terrace use:</strong> Many families use the terrace for drying, gatherings and festivals</li>
                <li><strong>Guests and festivals:</strong> Living and dining areas should handle crowds comfortably</li>
                <li><strong>Future floors:</strong> Plan columns, staircase and services so another floor can be added later</li>
                <li><strong>Neighbours:</strong> Shared walls and drainage need careful planning</li>
              </ul>
              <p className="mt-3">
                If you follow Vastu or other traditions, tell your architect at
                the start. We plan around your preferences and discuss what is
                practical for your plot.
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
                <li><strong>Step 6: Plan review.</strong> Final plan reviewed with you room by room, with furniture and dimensions.</li>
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
                      <td className="border border-gray-200 px-4 py-3">Plan review</td>
                      <td className="border border-gray-200 px-4 py-3">Owners who already have a plan</td>
                      <td className="border border-gray-200 px-4 py-3">Second opinion on layout, light and practicality</td>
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
                The cost of house planning and construction depends on:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Plot size and built-up area</li>
                <li>Number of floors</li>
                <li>Design complexity and elevation</li>
                <li>Scope of drawings and services</li>
                <li>Whether approval support is included</li>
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
                Where House Plan Budgets Go Wrong
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>A plan that does not match the budget from the start</li>
                <li>Changing the plan after the slab is cast</li>
                <li>Starting construction before drawings are final</li>
                <li>Adding rooms that reduce light and ventilation</li>
                <li>Complex shapes and projections that raise structural cost</li>
                <li>Not budgeting for finishes, fittings and external work</li>
                <li>Skipping waterproofing and paying for repairs later</li>
                <li>No reserve for changes</li>
              </ul>
              <p className="mt-3">
                Design is the cheapest place to save money, because nothing is
                built yet.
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
                <li>Reference plans or photos of homes you like and dislike</li>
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
                <li><strong>Before any construction starts.</strong> Plan first, build second.</li>
                <li><strong>When you already have a plan.</strong> A review before building can save costly changes.</li>
                <li><strong>When thinking of an extra floor.</strong> Structural checks should come first.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Why Owners Consider MTBOSS for House Plans
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Family first, plan second.</strong> We start with how you live and what you can spend.</li>
                <li><strong>Plan review with furniture and dimensions.</strong> We walk you through the plan before it is frozen.</li>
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
                Mistakes People Make When Choosing an Architect for House Plan
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Choosing only on the lowest fee</li>
                <li>Buying a ready-made plan without checking it against the plot</li>
                <li>Approving a plan with no dimensions or furniture</li>
                <li>Not understanding plot, built-up and carpet area</li>
                <li>Not sharing the family brief or budget</li>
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
                <li>Will the plan show room sizes and furniture?</li>
                <li>Which drawings will I receive, and at which stages?</li>
                <li>How will you handle light, ventilation and privacy on my plot?</li>
                <li>Who prepares the structural drawings?</li>
                <li>What help will you give with approvals, and what is excluded?</li>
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
                <li>Reference plans or photos of homes you like</li>
                <li>Any existing plan or quote you want reviewed</li>
              </ul>
              <p className="mt-3">
                Do not worry if you do not have everything. Share what you have,
                and we will guide you on the rest.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Contact MTBOSS: Architect for House Plan in Meerut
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
                If you want an architect for your house plan in Meerut who
                studies your plot, shows dimensions and furniture and puts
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
                  <h4 className="font-semibold text-gray-900">1. How do I choose an architect for a house plan in Meerut?</h4>
                  <p>
                    Look for an architect who asks about your family and budget
                    first, studies your plot, shows more than one option, marks
                    dimensions clearly, explains approvals honestly and gives a
                    written scope. Use the checklist on this page to compare
                    firms.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">2. Is MTBOSS the best architect for house plans in Meerut?</h4>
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
                  <h4 className="font-semibold text-gray-900">4. Should I buy a ready-made house plan?</h4>
                  <p>
                    Only if an architect confirms it suits your plot size, shape,
                    road side and needs. A custom plan usually uses the plot
                    better.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">5. What is the difference between built-up area and carpet area?</h4>
                  <p>
                    Built-up area is the total constructed area including walls,
                    balconies and staircases. Carpet area is the usable floor
                    area inside rooms. We mark both clearly on your drawing.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">6. Can you review a plan I already have?</h4>
                  <p>
                    Yes. Send us the plan and your plot details, and we can give
                    a second opinion on layout, light, ventilation and
                    practicality.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">7. Can you help with the approval map?</h4>
                  <p>
                    We explain which approvals are likely to apply and prepare
                    drawings in the required format as agreed in your scope.
                    Final requirements and timelines depend on the relevant
                    authorities.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">8. Can MTBOSS handle design and construction together?</h4>
                  <p>
                    Yes. We offer architecture, interior, building elevation and
                    building contractor services, so one team can take your home
                    from plan to completion, as agreed in your written scope.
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