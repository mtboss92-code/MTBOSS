import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            Inspection-Led Treatment for Homes, Shops and Offices
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section>
              <p>
                Pests rarely announce themselves. A cockroach in the kitchen at
                night, a trail of ants near the sink, mud tubes behind a
                wardrobe or a cloud of mosquitoes on the balcony can turn a
                comfortable home into a daily irritation. Left alone, pests
                contaminate food, damage wood and wiring, spread germs and make
                people uneasy in their own space.
              </p>
              <p className="mt-3">
                The best pest control in Rampur is not about spraying everywhere
                and hoping for the best. It starts with finding which pest you
                have, where it enters, why it stays and how to remove it with
                minimum risk to your family.
              </p>
              <p className="mt-3">
                This page explains how pest control works and how MTBOSS
                approaches it. MTBOSS Construction Private Limited is a
                Moradabad-based architect, interior designer and construction
                company that builds residential projects from affordable housing
                to luxury villas and offers doorstep home services, including
                pest control, with quality work, transparent pricing and on-time
                delivery.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Common Pests at a Glance
              </h3>
              <p className="mb-3">
                The table summarises common pests, their signs and hiding places.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Pest
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Common signs
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Where it hides
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Cockroaches
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Droppings, egg cases, musty smell, night movement
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Kitchen, drains, behind appliances
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Termites
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Mud tubes, hollow-sounding wood, winged insects near
                        windows
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Wardrobes, doors, skirting, wall edges
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Ants
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Trails to food, nests near cracks
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Kitchen, balconies, garden edges
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Bed bugs
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Bite marks, blood spots, tiny dark stains
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Mattress seams, bed frames, sofas
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Rodents
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Gnaw marks, droppings, scratching sounds
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Ceilings, storage, behind kitchen units
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Mosquitoes and flies
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Biting, buzzing, standing water
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Drains, planters, tanks, dustbins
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
                Pest Control Services Offered by MTBOSS for Rampur Clients
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Inspection and pest identification:</strong> Checking
                  rooms, drains, wood, storage and entry points to find the real
                  problem.
                </li>
                <li>
                  <strong>General pest control:</strong> Cockroaches, ants, flies
                  and other crawling insects.
                </li>
                <li>
                  <strong>Termite control:</strong> Treatment for existing
                  infestations and protection planning for new construction.
                </li>
                <li>
                  <strong>Bed bug treatment:</strong> Targeted treatment of beds,
                  sofas and surrounding areas.
                </li>
                <li>
                  <strong>Rodent control:</strong> Baiting, trapping and
                  entry-point sealing.
                </li>
                <li>
                  <strong>Mosquito control:</strong> Treatment of breeding spots
                  and resting areas.
                </li>
                <li>
                  <strong>Kitchen and restaurant pest control:</strong> Treatment
                  planned around food areas and working hours.
                </li>
                <li>
                  <strong>Office, shop and showroom pest control:</strong>{" "}
                  Schedules that avoid disturbing business hours.
                </li>
                <li>
                  <strong>Apartment, villa and society pest control:</strong>{" "}
                  Common areas, individual homes and drains.
                </li>
                <li>
                  <strong>Repeat-visit plans:</strong> Follow-up visits for
                  stubborn or recurring pests.
                </li>
                <li>
                  <strong>Pest-proofing repairs:</strong> Sealing cracks, fixing
                  drainage gaps and repairing damaged wood through our masonry,
                  plumbing and carpentry support.
                </li>
              </ul>
              <p className="mt-3">
                Final scope for each project is discussed and confirmed with the
                MTBOSS team before work begins. Methods and products are chosen
                after inspection, based on the pest, the property and the people
                who use it.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What Makes Pest Control the &ldquo;Best&rdquo; Choice
              </h3>
              <p className="mb-3">
                A good provider is judged by what happens before and after the
                spray.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Inspection first:</strong> Treatment without inspection
                  is guesswork.
                </li>
                <li>
                  <strong>Correct identification:</strong> Different pests need
                  different methods.
                </li>
                <li>
                  <strong>Targeted treatment:</strong> Cracks, drains, voids and
                  hiding spots, not just visible surfaces.
                </li>
                <li>
                  <strong>Clear written scope:</strong> Areas, pests, number of
                  visits and payment terms stated upfront.
                </li>
                <li>
                  <strong>Safety briefing:</strong> Clear instructions on what to
                  cover, remove and avoid.
                </li>
                <li>
                  <strong>Follow-up:</strong> A second look when pests are
                  persistent.
                </li>
                <li>
                  <strong>Prevention advice:</strong> Simple changes that stop
                  pests returning.
                </li>
                <li>
                  <strong>Honest communication:</strong> Plain answers on what
                  can and cannot be solved in one visit.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How We Approach Different Pests
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Cockroaches:</strong> Gel baiting and targeted
                  treatment in kitchens, drains and wet areas, with advice on
                  food storage and waste handling.
                </li>
                <li>
                  <strong>Termites:</strong> Inspection of wood, walls and soil
                  contact points, followed by treatment suited to the infestation
                  and the building.
                </li>
                <li>
                  <strong>Ants:</strong> Locating trails and nests, then treating
                  entry points and food-attracting areas.
                </li>
                <li>
                  <strong>Bed bugs:</strong> Treatment of mattresses, frames,
                  furniture joints and nearby cracks, often with a follow-up
                  visit.
                </li>
                <li>
                  <strong>Rodents:</strong> Identifying entry routes, using baits
                  or traps and closing gaps so they do not return.
                </li>
                <li>
                  <strong>Mosquitoes and flies:</strong> Removing breeding water,
                  treating resting areas and advising on drains and tanks.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Pest Control for Different Properties
              </h3>
              <p className="mb-3">
                The table summarises property-wise pest concerns and planning
                priorities.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Property
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Main concerns
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Planning priority
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Independent house
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Termites, ants, rodents, garden mosquitoes
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Whole-building inspection, outdoor areas
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Apartment
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Cockroaches, ants, bed bugs spreading between flats
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Kitchen, drains, shafts, society coordination
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Restaurant or food unit
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Cockroaches, flies, rodents
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Food-safe planning, off-hours treatment
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Shop and showroom
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Rodents, termites in fixtures, insects
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Storage, false ceiling, display units
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Office
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Cockroaches, ants, rodents
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Pantry, cable routes, flexible timing
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Warehouse and godown
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Rodents, grain pests, termites
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Storage layout, entry points, regular visits
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Prepare Before the Technician Arrives
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Clear access to kitchens, cupboards, beds and storage areas.</li>
                <li>Cover or remove food, utensils and drinking water as advised.</li>
                <li>
                  Keep children, elders and pets away from treated areas during
                  the time you are told.
                </li>
                <li>Move light furniture away from walls where possible.</li>
                <li>Point out where you have seen pests and at what time.</li>
                <li>Keep photos of damaged wood, droppings or bite marks ready.</li>
                <li>
                  Note any allergies, pregnancy or health concerns so the team
                  can plan accordingly.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Safety for Family, Children and Pets
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Plan around people:</strong> Products and methods are
                  selected with your household in mind.
                </li>
                <li>
                  <strong>Clear instructions:</strong> The team explains how long
                  to stay away and when it is safe to return.
                </li>
                <li>
                  <strong>Food areas:</strong> Kitchens are covered and cleaned
                  as advised before and after treatment.
                </li>
                <li>
                  <strong>Storage:</strong> Chemicals are handled carefully by
                  the team, not left behind in the home.
                </li>
                <li>
                  <strong>Questions welcome:</strong> Ask about the products
                  used, their purpose and precautions.
                </li>
                <li>
                  <strong>Special cases:</strong> Homes with infants, elders,
                  aquariums or sensitive family members need extra planning, so
                  tell us early.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                After Treatment: Keeping Pests Away
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Fix leaking taps and pipes, because moisture attracts pests.</li>
                <li>Keep kitchen platforms, sinks and floors clean and dry at night.</li>
                <li>Store grains and food in sealed containers.</li>
                <li>Empty dustbins daily and keep them covered.</li>
                <li>Seal cracks around pipes, doors, windows and skirting.</li>
                <li>Clear stagnant water from planters, coolers, tanks and open drains.</li>
                <li>Keep wooden furniture away from damp walls and floors.</li>
                <li>Inspect regularly and report early signs to the team.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Choose Your Pest Control Package
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Single-pest package:</strong> One pest, one property.
                </li>
                <li>
                  <strong>General home package:</strong> Cockroaches, ants and
                  other common insects.
                </li>
                <li>
                  <strong>Termite protection package:</strong> Treatment for
                  infestation or planning for new buildings.
                </li>
                <li>
                  <strong>Bed bug package:</strong> Treatment with a follow-up
                  visit.
                </li>
                <li>
                  <strong>Rodent package:</strong> Control with entry-point
                  sealing.
                </li>
                <li>
                  <strong>Commercial package:</strong> Kitchens, shops, offices
                  and godowns on a regular schedule.
                </li>
                <li>
                  <strong>Annual plan:</strong> Periodic visits to keep problems
                  from returning.
                </li>
                <li>
                  <strong>Pest control with renovation:</strong> Pest-proofing
                  built into repairs and interior work.
                </li>
              </ul>
              <p className="mt-3">
                Scope and specifications are agreed in writing before work
                begins, so you know exactly what is included.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Rampur Planning Notes
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Monsoon and humidity:</strong> Mosquitoes, cockroaches
                  and termites become more active, so early treatment helps.
                </li>
                <li>
                  <strong>Summer heat:</strong> Ants and insects move indoors in
                  search of water and shade.
                </li>
                <li>
                  <strong>Winter:</strong> Rodents seek warm corners, and bed
                  bugs can persist indoors.
                </li>
                <li>
                  <strong>Older and dense buildings:</strong> Shared walls,
                  narrow lanes and old woodwork need thorough inspection.
                </li>
                <li>
                  <strong>Food and grain storage:</strong> Shops, godowns and
                  kitchens benefit from regular checks.
                </li>
                <li>
                  <strong>Drains and open plots:</strong> Nearby standing water
                  and waste affect pest levels.
                </li>
                <li>
                  <strong>Festival and wedding seasons:</strong> Treat homes and
                  event spaces well before guests arrive.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How MTBOSS Approaches a Pest Control Project
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Step 1: Enquiry.</strong> You contact MTBOSS through
                  the website, phone or WhatsApp and describe the pest, location
                  and property.
                </li>
                <li>
                  <strong>Step 2: Details and photos.</strong> Share what you
                  have seen and when, and attach photos if available.
                </li>
                <li>
                  <strong>Step 3: Budget Calculator.</strong> The free Budget
                  Calculator on our website gives a starting estimate where
                  applicable.
                </li>
                <li>
                  <strong>Step 4: Site inspection.</strong> The team checks
                  kitchens, bathrooms, wood, drains and entry points. Share your
                  locality in Rampur, and the team will confirm arrangements.
                </li>
                <li>
                  <strong>Step 5: Pest identification.</strong> The pest and its
                  source are identified before any treatment is chosen.
                </li>
                <li>
                  <strong>Step 6: Treatment plan.</strong> Methods, areas and
                  number of visits are explained clearly.
                </li>
                <li>
                  <strong>Step 7: Itemised estimate.</strong> A clear, item-wise
                  cost outline is prepared from the agreed scope.
                </li>
                <li>
                  <strong>Step 8: Agreement.</strong> Scope, timeline,
                  precautions and payment stages are written down before work
                  begins.
                </li>
                <li>
                  <strong>Step 9: Preparation.</strong> You receive simple
                  instructions on covering food and clearing areas.
                </li>
                <li>
                  <strong>Step 10: Treatment.</strong> The team carries out the
                  planned treatment in sequence.
                </li>
                <li>
                  <strong>Step 11: Safety briefing.</strong> You are told how
                  long to keep areas clear and what to do afterwards.
                </li>
                <li>
                  <strong>Step 12: Follow-up.</strong> A re-check or repeat visit
                  is arranged where the pest needs it.
                </li>
                <li>
                  <strong>Step 13: Prevention advice and support.</strong>{" "}
                  Cleaning, sealing and repair tips, with doorstep support for
                  future needs.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Factors That Affect Pest Control Cost in Rampur
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Type of pest:</strong> Termites and bed bugs usually
                  need more work than common insects.
                </li>
                <li>
                  <strong>Size of the property:</strong> Larger homes and
                  commercial spaces take more time and material.
                </li>
                <li>
                  <strong>Severity of infestation:</strong> Heavy or hidden
                  infestations need stronger planning.
                </li>
                <li>
                  <strong>Number of visits:</strong> Some pests need follow-up
                  treatment.
                </li>
                <li>
                  <strong>Treatment method:</strong> Baiting, spraying, injection
                  and proofing differ in effort and cost.
                </li>
                <li>
                  <strong>Areas to be covered:</strong> Interiors, outdoors,
                  drains, storage and furniture.
                </li>
                <li>
                  <strong>Access and clutter:</strong> Hard-to-reach areas add
                  time.
                </li>
                <li>
                  <strong>Pest-proofing repairs:</strong> Sealing, plumbing or
                  carpentry work adds to the scope.
                </li>
                <li>
                  <strong>Urgency and scheduling:</strong> Off-hours or fast
                  service can affect cost.
                </li>
              </ul>
              <p className="mt-3">
                Start with the free MTBOSS Budget Calculator on our website, then
                request a detailed quote after inspection.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Common Pest Control Mistakes to Avoid
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Spraying store-bought products without knowing the pest.</li>
                <li>Treating only the visible insects and not the source.</li>
                <li>Ignoring leaks, moisture and food waste that keep pests coming.</li>
                <li>Delaying termite inspection until furniture is already damaged.</li>
                <li>Skipping follow-up visits for bed bugs and heavy infestations.</li>
                <li>Not covering food or following safety instructions.</li>
                <li>Choosing a provider on price alone, without a written scope.</li>
                <li>Treating one flat or shop while neighbours stay untreated.</li>
                <li>Forgetting to seal cracks and gaps after treatment.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What to Share When You Enquire
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Pest type:</strong> What you have seen, or a photo if
                  possible.
                </li>
                <li>
                  <strong>Location:</strong> Locality in Rampur, floor and type
                  of property.
                </li>
                <li>
                  <strong>Problem areas:</strong> Kitchen, bedroom, wardrobe,
                  terrace, godown or office.
                </li>
                <li>
                  <strong>Duration:</strong> How long the problem has lasted and
                  when it is worst.
                </li>
                <li>
                  <strong>Past treatment:</strong> Earlier sprays or services and
                  how they worked.
                </li>
                <li>
                  <strong>Household details:</strong> Children, elders, pets and
                  any health concerns.
                </li>
                <li>
                  <strong>Preferred timing:</strong> Morning, evening or
                  non-working hours.
                </li>
                <li>
                  <strong>Property size:</strong> Approximate area or number of
                  rooms.
                </li>
                <li>
                  <strong>Scope:</strong> One-time treatment, follow-ups or a
                  regular plan.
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
                Why Choose MTBOSS for Pest Control in Rampur
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Inspection before quotation:</strong> Treatment is
                  planned after checking the actual site.
                </li>
                <li>
                  <strong>Construction know-how:</strong> Understanding of walls,
                  wood, drains and plumbing helps find how pests enter.
                </li>
                <li>
                  <strong>Pest-proofing support:</strong> Repairs and sealing
                  handled through the same company.
                </li>
                <li>
                  <strong>Free Budget Calculator:</strong> A simple way to get a
                  starting estimate.
                </li>
                <li>
                  <strong>Transparent estimates:</strong> Written, itemised
                  quotes with scope stated clearly.
                </li>
                <li>
                  <strong>Single point of contact:</strong> Pest control,
                  repairs, painting and plumbing coordinated together.
                </li>
                <li>
                  <strong>Residential and commercial range:</strong> Homes,
                  shops, offices and godowns.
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
                Contact MTBOSS: Best Pest Control in Rampur
              </h3>
              <p className="mb-3">
                Don&apos;t wait for the problem to spread. Send us a photo on
                WhatsApp or call today, and our team will guide you on the next
                step.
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
                  India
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
                  <strong>Q1. What does pest control include?</strong>
                  <br />
                  It usually covers inspection, pest identification, treatment
                  of affected areas, safety instructions, follow-up where needed
                  and prevention advice. The exact scope is written in the
                  agreement.
                </li>
                <li>
                  <strong>Q2. Does MTBOSS provide pest control in Rampur?</strong>
                  <br />
                  MTBOSS offers pest control as one of its doorstep home
                  services. Share your locality in Rampur and your requirement,
                  and the team will confirm availability and arrangements.
                </li>
                <li>
                  <strong>Q3. Is pest control safe for children and pets?</strong>
                  <br />
                  Products and methods are chosen with your household in mind,
                  and the team explains how long to keep areas clear. Tell us
                  about infants, elders and pets when you enquire.
                </li>
                <li>
                  <strong>Q4. How do I know if I have termites?</strong>
                  <br />
                  Common signs include mud tubes on walls, hollow-sounding wood,
                  powdery wood dust and winged insects near windows. An
                  inspection confirms the problem.
                </li>
                <li>
                  <strong>Q5. How many visits are needed?</strong>
                  <br />
                  Common insects may need one treatment, while termites, bed bugs
                  and heavy infestations often need follow-up. The plan is
                  explained after inspection.
                </li>
                <li>
                  <strong>Q6. Can you treat shops, offices and restaurants?</strong>
                  <br />
                  Yes. Commercial spaces can be planned around working hours and
                  food areas.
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