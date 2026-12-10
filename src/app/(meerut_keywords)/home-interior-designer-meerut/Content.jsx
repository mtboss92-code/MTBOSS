import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            A Simple Way to Shortlist, Compare and Hire
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section>
              <p>
                Searching for a home interior designer in Meerut usually brings
                up dozens of names, all with beautiful photos and all promising
                the best work. The photos do not tell you what you most need to
                know: who will actually supervise your site, what material goes
                behind the finish and what happens if something goes wrong in
                month three.
              </p>
              <p className="mt-3">
                So instead of another list of &quot;top designers&quot;, this
                page gives you a method. You will find a shortlist plan, a
                scoring table you can fill in for every firm you meet, the
                questions to ask in the first meeting and the warning signs to
                watch for. Use it on any designer, including us. MTBOSS
                Construction Private Limited is an architect, interior designer
                and construction company serving Moradabad and Bareilly. Because
                we also handle construction, waterproofing, repair and painting,
                we look at the walls, wiring and plumbing behind your interiors,
                not only the surface. We are glad to be scored on every point
                below.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Quick Answer: What to Look for in a Home Interior Designer
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">What to check</th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">A good designer</th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">A warning sign</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">First meeting</td>
                      <td className="border border-gray-200 px-4 py-3">Asks about your family, routine and budget</td>
                      <td className="border border-gray-200 px-4 py-3">Shows a portfolio and talks only about style</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Measurements</td>
                      <td className="border border-gray-200 px-4 py-3">Measures before quoting</td>
                      <td className="border border-gray-200 px-4 py-3">Quotes from a photo or a rough area</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Plan</td>
                      <td className="border border-gray-200 px-4 py-3">Shows layout and storage before finishes</td>
                      <td className="border border-gray-200 px-4 py-3">Jumps straight to colours and décor</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Materials</td>
                      <td className="border border-gray-200 px-4 py-3">Writes down board, finish, hardware and paint</td>
                      <td className="border border-gray-200 px-4 py-3">&quot;Premium quality&quot; with no details</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Quote</td>
                      <td className="border border-gray-200 px-4 py-3">Itemised by room and work</td>
                      <td className="border border-gray-200 px-4 py-3">One lump sum or a vague per-sq-ft rate</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Timeline</td>
                      <td className="border border-gray-200 px-4 py-3">Stage-wise dates linked to payments</td>
                      <td className="border border-gray-200 px-4 py-3">A single promised date with nothing behind it</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Site</td>
                      <td className="border border-gray-200 px-4 py-3">Named supervisor and regular checks</td>
                      <td className="border border-gray-200 px-4 py-3">Everything left to the labour team</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">After handover</td>
                      <td className="border border-gray-200 px-4 py-3">Written terms for fixes and touch-ups</td>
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
                Every firm says it is the best. We would rather you judge us on
                evidence. The right home interior designer for you is the one
                who:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Listens before designing</li>
                <li>Explains the plan and materials in plain language</li>
                <li>Writes scope, specifications, price and timeline down</li>
                <li>Plans for storage and daily life, not only photographs</li>
                <li>Is honest about budget and trade-offs</li>
                <li>Stays accountable until the work is handed over</li>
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
                <li>Painting, false ceiling, carpentry, tile and marble, plumbing, electrical, waterproofing and repair through the same company</li>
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
                Designer, Contractor, Carpenter or Turnkey Firm: Who Do You Need?
              </h3>
              <p className="mb-3">
                Many homeowners hire the wrong kind of provider simply because
                the names sound alike. Here is the practical difference.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Interior designer:</strong> Plans the layout, storage, materials, lighting and look, and prepares drawings. Some also execute; some only design.</li>
                <li><strong>Interior contractor:</strong> Executes the work, often from a design you already have. Good at building, but may not plan the space.</li>
                <li><strong>Carpenter or local workshop:</strong> Makes furniture and wardrobes. Often skilled and affordable, but usually works to your instructions without a full plan.</li>
                <li><strong>Turnkey design and build firm:</strong> Designs and executes together, so one team is responsible from the first sketch to handover.</li>
              </ul>
              <p className="mt-3">
                Which route is right depends on your project. If you only need
                one wardrobe, a good carpenter may be enough. If you are doing a
                full home or a renovation, a single team that designs, builds
                and finishes reduces gaps between what was drawn and what is
                delivered. MTBOSS works in the turnkey way, and also takes
                design-only or selected-room projects. We will tell you honestly
                which fits your home.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The 7-Step Shortlist Plan
              </h3>
              <p className="mb-3">
                You can finish this in about a week of evenings. It saves you
                from deciding on charm alone.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Step 1: Write your one-page brief.</strong> List the rooms, who lives in the home, your top three annoyances with the current space, a budget range and your move-in date.</li>
                <li><strong>Step 2: Collect three to four names.</strong> Ask friends and neighbours, look at project galleries and check how each firm presents completed work.</li>
                <li><strong>Step 3: Send everyone the same brief.</strong> Equal information gives you comparable replies. Notice who responds clearly and who responds with a sales pitch.</li>
                <li><strong>Step 4: Hold a site meeting.</strong> A good designer measures, asks questions and looks at walls, ceilings, light and services, not only furniture.</li>
                <li><strong>Step 5: Ask for a written proposal.</strong> It should arrive itemised. Do not compare verbal numbers.</li>
                <li><strong>Step 6: Score each firm.</strong> Use the scorecard below.</li>
                <li><strong>Step 7: Check completed work and talk to the team.</strong> Ask who will supervise your site and look at finished work if possible.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The Scorecard: Rate Each Firm Out of 5
              </h3>
              <p className="mb-3">
                Copy this into your notes. Give each firm 1 to 5 on every line,
                then add up.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">Question</th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">What a 5 looks like</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Did they ask about my family and routine?</td>
                      <td className="border border-gray-200 px-4 py-3">Detailed questions, notes taken</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Did they measure the site?</td>
                      <td className="border border-gray-200 px-4 py-3">Every room measured, services checked</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Is the layout logical?</td>
                      <td className="border border-gray-200 px-4 py-3">Storage and movement planned first</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Are materials named?</td>
                      <td className="border border-gray-200 px-4 py-3">Board, finish, hardware and paint written down</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Is the quote itemised?</td>
                      <td className="border border-gray-200 px-4 py-3">Room-wise, with quantities</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Is the timeline staged?</td>
                      <td className="border border-gray-200 px-4 py-3">Dates linked to payment stages</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Is supervision real?</td>
                      <td className="border border-gray-200 px-4 py-3">Named person, visit schedule</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Do they mention damp, wiring, plumbing?</td>
                      <td className="border border-gray-200 px-4 py-3">Checked before finishes</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Are terms clear after handover?</td>
                      <td className="border border-gray-200 px-4 py-3">Written, with duration</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Do they communicate well?</td>
                      <td className="border border-gray-200 px-4 py-3">Prompt, honest, no pressure</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3">
                A firm that scores well on materials, supervision and terms is
                usually safer than one with the most impressive 3D images.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The First Meeting: What a Good Designer Will Ask You
              </h3>
              <p className="mb-3">
                Pay attention to the questions you are asked. They show how the
                firm thinks.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Who lives here, and how old are they?</li>
                <li>Do you cook daily, or occasionally? What do you cook?</li>
                <li>Do you work from home? Does anyone study at home?</li>
                <li>How many guests do you usually host, and how often?</li>
                <li>What bothers you most about your current home?</li>
                <li>Which furniture do you want to keep?</li>
                <li>Do you follow Vastu or other preferences?</li>
                <li>What is your budget range, and which phase matters most?</li>
                <li>When do you want to move in?</li>
              </ul>
              <p className="mt-3">
                A designer who skips these questions and goes straight to styles
                is designing for a catalogue, not for you.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What You Should Ask the Designer
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Will you measure my home before quoting?</li>
                <li>What boards, finishes, hardware and paint will you use? Can I see samples?</li>
                <li>How will you plan storage for my family?</li>
                <li>Who supervises on site, and how often do you visit?</li>
                <li>How many revisions are included?</li>
                <li>How are payments linked to stages?</li>
                <li>What is excluded from your quote?</li>
                <li>What happens if something fails after handover?</li>
                <li>Can I see completed work?</li>
              </ul>
              <p className="mt-3">
                MTBOSS is happy to answer all of these before you commit.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The 10-Point Checklist for a Home Interior Designer in Meerut
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900">1. Do They Ask About Your Family Before Designing?</h4>
                  <p>
                    A couple, a family with young children and a joint family
                    with elders need very different homes.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We start with your family brief and budget, before any drawing begins.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">2. Do They Measure Every Room?</h4>
                  <p>
                    Accurate measurements prevent wardrobes that do not fit and
                    kitchens that clash with pipes.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We ask for plans and photos first, then plan a site visit within the arrangements confirmed for Meerut.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">3. Do They Plan Layout Before Look?</h4>
                  <p>
                    Where the sofa sits, how people walk and where storage goes
                    decide how a home feels long after the colours stop
                    mattering.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We plan layout, storage and movement first, then materials and finishes.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">4. Do They Show Previews You Can Change?</h4>
                  <p>
                    Ask whether layouts and 3D views are made for your home and
                    whether changes are included.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> We share layouts and design directions for your feedback and agree revision rounds in writing.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">5. Do They Name Materials?</h4>
                  <p>
                    Ask for board type and thickness, laminate or veneer,
                    hardware make, paint type and flooring specification.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> Materials and finishes are listed in the written proposal.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">6. Is the Quote Itemised?</h4>
                  <p>
                    An itemised quote lets you compare firms fairly and avoids
                    surprise charges.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> Scope, rooms, materials, charges and timeline are written down before work begins.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">7. Do They Check What Is Behind the Walls?</h4>
                  <p>
                    Damp, cracks, weak wiring and old pipes cause failures behind
                    new finishes.
                  </p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> As a construction company that also handles waterproofing and repair, we check these before finishes go on.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">8. Is Site Supervision Real?</h4>
                  <p>Quality depends on the people on site.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> The team supervises execution as agreed in your written scope, and we tell you who your point of contact is.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">9. Are Timeline and Payments Linked to Stages?</h4>
                  <p>Delays are the most common complaint in home interiors.</p>
                  <p className="mt-2">
                    <strong>MTBOSS approach:</strong> Stages, timeline and payment schedule are agreed in writing at the start.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">10. Can They Show Completed Work?</h4>
                  <p>
                    Ask for completed projects and notice how the firm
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
                <li>A fixed price quoted without seeing the home</li>
                <li>A per-square-foot rate with no list of inclusions</li>
                <li>Refusal to name boards, brands or finishes</li>
                <li>A large advance with no stage-wise schedule</li>
                <li>No written agreement or a vague scope</li>
                <li>Pressure to sign today for a &quot;limited offer&quot;</li>
                <li>3D images copied from other projects</li>
                <li>No questions about how you live</li>
                <li>Ignoring damp walls or old wiring</li>
                <li>No clear answer on who supervises the site</li>
              </ul>
              <p className="mt-3">
                If you notice two or more of these, get another opinion.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How to Compare Home Interior Quotes
              </h3>
              <p className="mb-3">
                Two quotes can differ because they include different things.
                Compare:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Rooms covered:</strong> Which rooms and which areas inside each room?</li>
                <li><strong>Materials:</strong> Board, thickness, laminate or veneer, hardware, finishes</li>
                <li><strong>Work included:</strong> Carpentry, ceiling, paint, flooring, electrical points, plumbing changes</li>
                <li><strong>Design deliverables:</strong> Layouts, 3D views, working drawings</li>
                <li><strong>Revisions:</strong> How many rounds?</li>
                <li><strong>Timeline:</strong> Start, stage dates and handover</li>
                <li><strong>Payment schedule:</strong> What is due and when?</li>
                <li><strong>After-service:</strong> What is covered, and for how long?</li>
                <li><strong>Exclusions:</strong> Furniture, appliances, curtains, décor and civil work</li>
              </ul>
              <p className="mt-3">
                The lowest quote is not always the lowest cost. A cheap job that
                peels or swells means paying twice.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Our Home Interior Services
              </h3>
              <p className="mb-3">
                Share your home details with the team to confirm scope and
                arrangements for Meerut.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Space planning and concept design:</strong> Layouts and a direction that fit your family</li>
                <li><strong>Living and dining areas:</strong> Seating plans, TV and wall units, lighting and feature walls</li>
                <li><strong>Bedrooms:</strong> Wardrobes, storage beds, dressing areas and bedside lighting</li>
                <li><strong>Modular kitchen:</strong> Layouts built around your cooking habits and storage</li>
                <li><strong>Wardrobes and storage:</strong> Made to fit your measurements</li>
                <li><strong>Children&apos;s rooms and study areas:</strong> Safe, durable and flexible designs</li>
                <li><strong>Pooja room:</strong> Compact planning with lighting and storage</li>
                <li><strong>False ceiling and lighting:</strong> Ceiling design with a planned lighting layout</li>
                <li><strong>Wall finishes and painting:</strong> Paint, textures, panels and feature walls</li>
                <li><strong>Flooring, tile and marble:</strong> Selection and execution</li>
                <li><strong>Balcony, entrance and staircase:</strong> First-impression and transition areas</li>
                <li><strong>Renovation:</strong> Updating an older home, with repairs and waterproofing where needed</li>
                <li><strong>Related services:</strong> Plumber, electrician, carpenter and building elevation through the same company</li>
              </ul>
              <p className="mt-3">
                Final scope for each project is discussed and confirmed with the
                MTBOSS team before work begins.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Design Styles: What Looks Good Versus What Lasts
              </h3>
              <p className="mb-3">
                Trends change faster than homes. Choose a style that suits how
                you live, and ask the designer about upkeep.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Modern and minimal:</strong> Clean lines and less clutter. Works well in compact flats, but needs enough hidden storage.</li>
                <li><strong>Contemporary with warm tones:</strong> Wood finishes, soft lighting and neutral walls. Easy to live with and easy to update.</li>
                <li><strong>Traditional and classic:</strong> Carved details, rich colours and heavier furniture. Suits larger rooms; plan cleaning and maintenance.</li>
                <li><strong>Indo-modern:</strong> A blend of traditional elements and simple lines. Popular in family homes because it feels familiar and fresh together.</li>
                <li><strong>Luxe look:</strong> Statement lighting, panels and rich finishes. Budget carefully, since small upgrades add up.</li>
              </ul>
              <p className="mt-3">
                Whichever you choose, ask how the finishes handle dust, cleaning,
                sunlight and everyday wear.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Room-by-Room: What to Insist On
              </h3>
              <p className="mb-2">
                <strong>Living room.</strong> Plan seating for your usual number of people, keep a clear walking path and add layered lighting and enough power points.
              </p>
              <p className="mb-2">
                <strong>Kitchen.</strong> Decide the stove, sink and fridge positions, storage for daily items, a chimney or exhaust and counter height before choosing finishes. Moisture-resistant boards and good hardware matter most here.
              </p>
              <p className="mb-2">
                <strong>Master bedroom.</strong> Wardrobe depth, loft use, bedside lighting and a calm palette matter more than decoration.
              </p>
              <p className="mb-2">
                <strong>Children&apos;s room.</strong> Washable finishes, rounded edges and storage that grows with the child.
              </p>
              <p className="mb-2">
                <strong>Elders&apos; room.</strong> Easy access, non-slip flooring and good lighting.
              </p>
              <p className="mb-2">
                <strong>Bathrooms.</strong> Waterproofing, ventilation, slope and non-slip tile matter far more than fittings.
              </p>
              <p className="mb-2">
                <strong>Pooja room.</strong> A small space deserves careful planning for storage, lighting and easy-to-maintain materials.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Home Interior Design in Meerut: Local Points to Consider
              </h3>
              <p className="mb-3">
                Meerut is a large city in western Uttar Pradesh, close to the
                Delhi–NCR region, with older neighbourhoods, newer colonies and
                growing residential areas.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Family size:</strong> Many homes house three generations, which means more storage and more wear</li>
                <li><strong>Festivals and weddings:</strong> Homes fill up, so layouts and lighting should handle crowds</li>
                <li><strong>Climate:</strong> Hot summers, winter fog and the monsoon affect ventilation, wood, paint and moisture control</li>
                <li><strong>Dust:</strong> Choose surfaces that are easy to wipe and maintain</li>
                <li><strong>Older houses:</strong> Check walls, wiring and plumbing before covering them</li>
                <li><strong>Mixed tastes:</strong> A good designer balances different preferences within one home</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Materials and Finishes: Where Quality Hides
              </h3>
              <p className="mb-3">Ask about:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Boards:</strong> Type, grade, thickness and moisture resistance</li>
                <li><strong>Surface finish:</strong> Laminate, veneer, acrylic, paint or PU, and wear behaviour</li>
                <li><strong>Hardware:</strong> Hinges, channels, handles and locks</li>
                <li><strong>Paint and putty:</strong> Preparation matters as much as the paint</li>
                <li><strong>Flooring and tile:</strong> Slip resistance and maintenance</li>
                <li><strong>Lighting and wiring:</strong> Fitting quality and safe electrical work</li>
                <li><strong>Ceiling materials:</strong> Moisture behaviour and weight</li>
              </ul>
              <p className="mt-3">
                Ask for the specification in writing, and ask to see samples
                before you approve.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Our Process: Simple and Transparent
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Step 1: Contact us.</strong> Call, WhatsApp or use the &quot;Get a Construction Quote&quot; option on our website.</li>
                <li><strong>Step 2: Share your details.</strong> Floor plan or photos, location, rooms, budget range and timeline.</li>
                <li><strong>Step 3: Brief and site visit.</strong> We discuss how you live and measure the home within the arrangements confirmed for Meerut.</li>
                <li><strong>Step 4: Written proposal.</strong> Scope, materials, charges, stages and timeline in writing.</li>
                <li><strong>Step 5: Layout and concept.</strong> Space plans and a design direction for your feedback.</li>
                <li><strong>Step 6: Detailed design.</strong> Materials, colours, lighting and working drawings once the concept is agreed.</li>
                <li><strong>Step 7: Selection.</strong> Samples and finishes approved by you.</li>
                <li><strong>Step 8: Execution.</strong> Carpentry, ceiling, painting, flooring and fittings under supervision.</li>
                <li><strong>Step 9: Snag check.</strong> A walk-through to list and fix remaining issues.</li>
                <li><strong>Step 10: Handover and care.</strong> Final cleaning and advice on maintaining your interiors.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Choose the Package That Fits Your Home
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
                      <td className="border border-gray-200 px-4 py-3">Consultation and advice</td>
                      <td className="border border-gray-200 px-4 py-3">Owners still deciding style or budget</td>
                      <td className="border border-gray-200 px-4 py-3">Discussion, site view and recommendation</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Design only</td>
                      <td className="border border-gray-200 px-4 py-3">Owners who will execute separately</td>
                      <td className="border border-gray-200 px-4 py-3">Layouts, 3D views and working drawings</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Full home interiors</td>
                      <td className="border border-gray-200 px-4 py-3">New or renovated homes</td>
                      <td className="border border-gray-200 px-4 py-3">Design plus carpentry, ceiling, paint and finishing</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Kitchen and wardrobes</td>
                      <td className="border border-gray-200 px-4 py-3">Owners starting with key areas</td>
                      <td className="border border-gray-200 px-4 py-3">Planning and execution of selected units</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Room makeover</td>
                      <td className="border border-gray-200 px-4 py-3">One or two rooms</td>
                      <td className="border border-gray-200 px-4 py-3">Wall finishes, lighting, ceiling and furniture plan</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Renovation with interiors</td>
                      <td className="border border-gray-200 px-4 py-3">Older homes</td>
                      <td className="border border-gray-200 px-4 py-3">Repairs, waterproofing and fresh interiors together</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">Turnkey design and build</td>
                      <td className="border border-gray-200 px-4 py-3">Owners wanting one team</td>
                      <td className="border border-gray-200 px-4 py-3">Design, construction, interiors and finishing</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3">
                Not sure which package fits? Message photos or your plan on
                WhatsApp, and we will suggest the right one.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Know the Cost Before You Commit
              </h3>
              <p className="mb-3">The cost of home interiors depends on:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Size of the home and number of rooms</li>
                <li>Scope: full home or selected rooms</li>
                <li>Quality of boards, finishes and hardware</li>
                <li>Amount of custom carpentry</li>
                <li>False ceiling and lighting design</li>
                <li>Flooring, tile and marble choices</li>
                <li>Electrical, plumbing and civil changes</li>
                <li>Whether furniture, appliances and décor are included</li>
                <li>New construction or renovation</li>
                <li>Timeline and site access</li>
              </ul>
              <p className="mt-3">
                An accurate figure needs a site visit, a clear brief and a
                written proposal. Be careful with quotes given without
                measurements and with very low prices that skip material
                details. If you are also planning construction, start with the
                free MTBOSS Budget Calculator at{" "}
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
                Where Home Interior Budgets Go Wrong
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Starting before the design is final</li>
                <li>Changing layouts after carpentry begins</li>
                <li>Choosing by looks and ignoring durability</li>
                <li>Leaving electrical and plumbing for later</li>
                <li>Skipping waterproofing</li>
                <li>Forgetting furniture, curtains and lighting</li>
                <li>Accepting a vague quote and paying for extras</li>
                <li>Adding &quot;small&quot; requests without checking cost</li>
              </ul>
              <p className="mt-3">
                A sensible order is: fix the base (waterproofing, wiring,
                plumbing), then built-in work (kitchen, wardrobes), then
                ceiling, lighting and paint, then flooring, and loose furniture
                last.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What You Can Do to Prepare
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>A floor plan or photos and rough measurements</li>
                <li>A budget range</li>
                <li>The rooms you want done first</li>
                <li>Pictures of styles and colours you like</li>
                <li>A list of must-have storage and furniture</li>
                <li>Details of family members: children, elders, pets</li>
                <li>Your move-in date or festival deadline</li>
                <li>Any quotes you have already received</li>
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
                <li><strong>Before finalising a flat or house.</strong> A designer can tell you how usable the layout is.</li>
                <li><strong>During construction.</strong> Electrical, plumbing and ceiling points are easiest to plan early.</li>
                <li><strong>Before buying furniture.</strong> Layouts decide what fits.</li>
                <li><strong>Before moving in.</strong> Interiors are far easier in an empty home.</li>
                <li><strong>Ahead of festivals and weddings.</strong> Allow enough time for design and finishing.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Why Owners Consider MTBOSS for Home Interiors
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Listen first, design second.</strong> We start with your family and budget.</li>
                <li><strong>Building knowledge.</strong> We understand walls, services and moisture, not just surfaces.</li>
                <li><strong>One team.</strong> Design, civil work, carpentry, waterproofing, painting and finishing through one company.</li>
                <li><strong>Written proposals.</strong> Scope, materials, charges, stages and timeline stated clearly.</li>
                <li><strong>Honest guidance.</strong> We tell you what is necessary, what is optional and what is not worth the cost.</li>
                <li><strong>Budget awareness.</strong> A free Budget Calculator and realistic discussions from day one.</li>
                <li><strong>Visible work.</strong> Our project gallery lets you see completed projects before you decide.</li>
                <li><strong>Local presence.</strong> Based on Kanth Road, Moradabad, serving Moradabad and Bareilly, with arrangements for Meerut clients confirmed on enquiry.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Mistakes People Make When Hiring a Home Interior Designer
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Choosing only on the lowest price</li>
                <li>Judging only by 3D images</li>
                <li>Accepting a quote without measurements</li>
                <li>Not asking for material specifications</li>
                <li>Paying a large advance with no stage-wise schedule</li>
                <li>Approving a design without checking storage</li>
                <li>Ignoring damp walls and wiring</li>
                <li>Not getting scope, timeline and terms in writing</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What to Send Us to Get Started Today
              </h3>
              <p className="mb-3">
                Send these on WhatsApp for the quickest response:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Floor plan or rough measurements</li>
                <li>Photos of each room</li>
                <li>Locality in Meerut, with a map pin if possible</li>
                <li>Type of home: flat, builder floor, house, villa or under construction</li>
                <li>Rooms you want done, and which first</li>
                <li>Your budget range</li>
                <li>Styles you like, with reference photos</li>
                <li>Family details and any special needs</li>
                <li>Your timeline or move-in date</li>
                <li>Any quotes you have already received</li>
              </ul>
              <p className="mt-3">
                Do not worry if you do not have everything. Share what you have,
                and we will guide you on the rest.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Contact MTBOSS: Home Interior Designer for Meerut
              </h3>
              <p className="mb-3">
                Planning a new home, a renovation or a room makeover, or want a
                second opinion on a quote? Contact us now.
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
                If you want a home interior designer in Meerut who listens
                first, names the materials and puts everything in writing,
                MTBOSS invites you to contact the team and score us on the
                checklist above.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Frequently Asked Questions (FAQs)
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900">1. How do I choose a home interior designer in Meerut?</h4>
                  <p>
                    Write a one-page brief, shortlist three or four firms, send
                    them the same brief, meet them on site, compare itemised
                    written proposals and score each one using the scorecard on
                    this page.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">2. Is MTBOSS the best home interior designer in Meerut?</h4>
                  <p>
                    We would rather you judge us than take our word for it.
                    MTBOSS offers architecture, interior, elevation and
                    construction services, and we are happy to be scored on the
                    points above. Compare our proposal with others and choose the
                    one that fits your home.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">3. Does MTBOSS work in Meerut?</h4>
                  <p>
                    MTBOSS Construction Private Limited is based in Moradabad
                    and serves Moradabad and Bareilly. Clients in Meerut can
                    contact the team with plans, photos and details to confirm
                    availability, scope and arrangements.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">4. What is the difference between an interior designer and an interior contractor?</h4>
                  <p>
                    A designer plans the layout, materials and look. A contractor
                    mainly executes. A turnkey firm does both, so one team is
                    responsible from design to handover.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">5. What should a home interior quote include?</h4>
                  <p>
                    Rooms covered, work included, material and brand
                    specifications, design deliverables, revisions, timeline,
                    payment schedule, after-service terms and exclusions.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">6. How much does home interior design cost?</h4>
                  <p>
                    It depends on home size, scope, materials, carpentry, ceiling
                    and lighting, flooring and whether it is new work or
                    renovation. An accurate figure needs a site visit and a
                    written proposal.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">7. Can you design only some rooms first?</h4>
                  <p>
                    Yes. Many owners start with the kitchen and wardrobes. We
                    plan the whole home on paper so each phase fits the next.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">8. How long does home interior work take?</h4>
                  <p>
                    It depends on size and scope. We give stage-wise timelines in
                    the written proposal rather than a vague promise.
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