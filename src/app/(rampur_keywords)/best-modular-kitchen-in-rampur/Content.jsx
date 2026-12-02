import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            What Makes a Kitchen Truly Good and How to Get One That Lasts
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section>
              <p>
                Everyone wants the best modular kitchen, but few people know
                what &ldquo;best&rdquo; actually means. It is not the most
                expensive one, the most glossy one or the one with the most
                accessories.
              </p>
              <p className="mt-3">
                A best kitchen is one that fits your family, handles your style
                of cooking, survives heat, steam and heavy use, stays easy to
                clean and still looks good years later. Two kitchens can look
                identical in a photo and behave very differently after three
                monsoons.
              </p>
              <p className="mt-3">
                Choosing the best modular kitchen in Rampur means looking beneath
                the surface: the board behind the laminate, the hardware inside
                the drawers, the way the layout supports your daily routine and
                the team that plans and installs it.
              </p>
              <p className="mt-3">
                This page shows how to judge a kitchen and a kitchen provider,
                and how MTBOSS approaches the work. MTBOSS Construction Private
                Limited is a Moradabad-based architect, interior designer and
                construction company that builds residential projects from
                affordable housing to luxury villas, serving Moradabad and
                Bareilly with quality work, transparent pricing and on-time
                delivery.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                The Best Kitchen Scorecard
              </h3>
              <p className="mb-3">
                Use this checklist to compare any modular kitchen design or
                quotation.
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
                      <td className="border border-gray-200 px-4 py-3">
                        Layout
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Smooth work triangle, enough counter beside the stove
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Cramped corners, blocked walking path
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Storage
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Heavy vessels, grains and appliances have defined places
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Lots of open space but no practical storage
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Cabinet material
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Good board with sealed edges
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Unspecified boards, rough or unsealed edges
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Hardware
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Smooth channels, strong hinges, tested pull-outs
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Wobbly drawers, thin fittings
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Countertop
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Heat and stain resistant, properly supported
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Surface that burns, stains or sags
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Chimney and ventilation
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Matched to your cooking, short duct route
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Powerful chimney on paper, poor duct in reality
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Services
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Plumbing, electrical and waterproofing planned first
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Cabinets planned without checking pipes and sockets
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Lighting
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Clear task light on the counter
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Only decorative lights
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Written scope
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Items, specifications, timeline and payment stages listed
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Verbal promises, vague quote
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Support
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Clear contact and follow-up after handover
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        No plan if something goes wrong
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
                Modular Kitchen Services Offered by MTBOSS for Rampur Clients
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Site visit and measurement:</strong> Checking size,
                  walls, windows, plumbing, electrical points and ventilation.
                </li>
                <li>
                  <strong>Layout and workflow planning:</strong> Placing the
                  stove, sink, fridge and storage around how you cook.
                </li>
                <li>
                  <strong>Concept and 3D views:</strong> Visual designs so you
                  can see the kitchen before work starts.
                </li>
                <li>
                  <strong>Cabinet design:</strong> Base, wall, tall and corner
                  units with lofts.
                </li>
                <li>
                  <strong>Countertop and backsplash planning:</strong> Surfaces
                  suited to heat, water and oil.
                </li>
                <li>
                  <strong>Hardware selection:</strong> Channels, hinges, baskets,
                  pull-outs and organisers.
                </li>
                <li>
                  <strong>Appliance planning:</strong> Space and connections for
                  chimney, hob, oven, microwave, fridge and dishwasher.
                </li>
                <li>
                  <strong>Lighting design:</strong> Task lighting and general
                  lighting planned together.
                </li>
                <li>
                  <strong>Plumbing, electrical and waterproofing:</strong>{" "}
                  Services planned and executed before cabinets are fitted.
                </li>
                <li>
                  <strong>Flooring and wall tiling:</strong> Anti-skid,
                  easy-clean surfaces.
                </li>
                <li>
                  <strong>False ceiling and painting:</strong> Finishes that match
                  the kitchen.
                </li>
                <li>
                  <strong>Kitchen renovation:</strong> Upgrading an old kitchen
                  without rebuilding the whole home.
                </li>
                <li>
                  <strong>Material supply and home services:</strong> Tiles,
                  paints and doorstep services such as plumber, electrician and
                  carpenter.
                </li>
              </ul>
              <p className="mt-3">
                Final scope for each project is discussed and confirmed with the
                MTBOSS team before work begins. Specialist items, such as
                appliances, are typically supplied by you or specialist vendors,
                and MTBOSS plans the kitchen around them.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Match the Kitchen to the Way You Cook
              </h3>
              <p className="mb-3">
                The table summarises what matters most for different cooking
                styles and households.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Your cooking style
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        What matters most
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Daily frying, tadka and heavy Indian cooking
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Strong chimney, heat-resistant counter, easy-clean
                        backsplash, durable shutters
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Light daily cooking
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Compact layout, smart storage, easy maintenance
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Large family or joint family
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Big counters, deep storage, space for two cooks, extra
                        appliances
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Working couples
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Quick-access storage, easy cleaning, space for small
                        appliances
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Frequent guests and functions
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Open layout, extra counter space, dining link, serving
                        storage
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Baking and appliance-heavy cooking
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Dedicated appliance zones, extra sockets, stable surfaces
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Elders in the home
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Easy-reach storage, non-slip flooring, safe layout
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Small flat or limited space
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Vertical storage, corner solutions, compact appliance
                        planning
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What Is Behind the Laminate
              </h3>
              <p className="mb-3">
                The surface colour is what you see in a photo, but the inside
                decides how long the kitchen lasts.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Cabinet board:</strong> Choose a board suited to
                  kitchen moisture and weight, and ask what grade is proposed.
                </li>
                <li>
                  <strong>Edge sealing:</strong> Sealed edges protect against
                  water, steam and swelling.
                </li>
                <li>
                  <strong>Back panels and joints:</strong> Strong backs and
                  proper joints keep cabinets square.
                </li>
                <li>
                  <strong>Shutter material:</strong> Laminate, acrylic, membrane,
                  PU and veneer differ in cleaning, wear and cost.
                </li>
                <li>
                  <strong>Plinth and base support:</strong> Water-resistant
                  support under base cabinets avoids damage from floor washing.
                </li>
                <li>
                  <strong>Hardware load rating:</strong> Drawers and baskets
                  should handle heavy vessels without sagging.
                </li>
                <li>
                  <strong>Fixing and alignment:</strong> Level cabinets and even
                  gaps show careful installation.
                </li>
                <li>
                  <strong>Countertop support:</strong> Proper support and joints
                  prevent cracks and sagging.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Hardware That Separates a Good Kitchen from an Average One
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Soft-close channels and hinges:</strong> Smooth and
                  quiet, and they last longer when properly chosen.
                </li>
                <li>
                  <strong>Deep drawers for vessels:</strong> Easier than reaching
                  into dark cabinets.
                </li>
                <li>
                  <strong>Corner pull-outs:</strong> Turn wasted corners into
                  useful storage.
                </li>
                <li>
                  <strong>Tall pantry units:</strong> Store grains, packets and
                  bottles neatly.
                </li>
                <li>
                  <strong>Thali and plate baskets:</strong> Practical for
                  everyday Indian meals.
                </li>
                <li>
                  <strong>Cutlery and masala organisers:</strong> Keep drawers
                  tidy and items easy to find.
                </li>
                <li>
                  <strong>Waste bins:</strong> Built-in or pull-out systems keep
                  the kitchen clean.
                </li>
                <li>
                  <strong>Appliance storage:</strong> Space for mixers, toasters
                  and other small appliances.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Layout Choices at a Glance
              </h3>
              <p className="mb-3">
                The table summarises common layouts and what to watch out for.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Layout
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Best for
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Watch out for
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Straight
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Small flats
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Limited counter and storage
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        L-shaped
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Most homes
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Corner dead space
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        U-shaped
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Larger kitchens and heavy cooking
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Tight spacing if the room is narrow
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Parallel
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Narrow rooms
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Enough walking space between counters
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Island or peninsula
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Large, open kitchens
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Clearances and services under the island
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Open kitchen
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Modern homes with dining link
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Strong chimney, odour control, neat storage
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Lighting, Chimney and Ventilation
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Under-cabinet task lights:</strong> Clear light on the
                  counter makes cutting and cooking safer.
                </li>
                <li>
                  <strong>General ceiling lights:</strong> Even lighting across
                  the room.
                </li>
                <li>
                  <strong>Chimney matched to cooking:</strong> Heavy frying needs
                  stronger smoke control than light cooking.
                </li>
                <li>
                  <strong>Short, straight duct:</strong> Long, bent ducts reduce
                  performance.
                </li>
                <li>
                  <strong>Window and exhaust fan:</strong> Fresh air reduces heat
                  and odour.
                </li>
                <li>
                  <strong>Early wiring plan:</strong> Sockets for appliances,
                  lights and chimney marked before cabinets go in.
                </li>
                <li>
                  <strong>Safe distances:</strong> Hob, chimney and cabinets
                  should follow safe clearances.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Services Planning: The Invisible Part of a Great Kitchen
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Plumbing:</strong> Sink, taps, drainage and water
                  purifier positions planned before tiling.
                </li>
                <li>
                  <strong>Gas pipeline:</strong> Placement planned for safety and
                  easy access.
                </li>
                <li>
                  <strong>Electrical points:</strong> Enough sockets for every
                  appliance, with dedicated points for heavy ones.
                </li>
                <li>
                  <strong>Waterproofing:</strong> Wet areas protected before
                  tiles and cabinets.
                </li>
                <li>
                  <strong>Slope and drainage:</strong> Floors drain properly near
                  the sink and washing area.
                </li>
                <li>
                  <strong>Concealed pipes and wiring:</strong> Neat services keep
                  the kitchen safe and tidy.
                </li>
                <li>
                  <strong>Coordination:</strong> Civil, plumbing, electrical and
                  carpentry work follow one plan.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Choosing the Right Kitchen Provider
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Ask to see the plan, not just the catalogue:</strong> A
                  good provider measures, asks about cooking and then designs.
                </li>
                <li>
                  <strong>Ask about board, hardware and finishes:</strong>{" "}
                  Specifications should be named, not vague.
                </li>
                <li>
                  <strong>Check who handles services:</strong> Civil, plumbing
                  and electrical work should be coordinated.
                </li>
                <li>
                  <strong>Ask for 3D views:</strong> You should see the kitchen
                  before it is built.
                </li>
                <li>
                  <strong>Get a written, itemised quote:</strong> Scope,
                  specifications, timeline and payment stages in writing.
                </li>
                <li>
                  <strong>Look at completed work:</strong> A project gallery or
                  blog shows real results.
                </li>
                <li>
                  <strong>Ask about timeline and sequence:</strong> Realistic
                  schedules and clear order of work.
                </li>
                <li>
                  <strong>Ask about support:</strong> Who to call if a hinge,
                  drawer or fitting needs attention later.
                </li>
                <li>
                  <strong>Avoid pressure:</strong> A good provider explains
                  options and lets you decide.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Choose Your Modular Kitchen Package
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Essential kitchen package:</strong> Base and wall units
                  with basic hardware and countertop.
                </li>
                <li>
                  <strong>Storage-focused package:</strong> Tall units, pull-outs
                  and organisers for heavy users.
                </li>
                <li>
                  <strong>Complete kitchen package:</strong> Cabinets, countertop,
                  backsplash, lighting, tiling and plumbing coordination.
                </li>
                <li>
                  <strong>Kitchen and utility package:</strong> Main kitchen plus
                  wash area and store.
                </li>
                <li>
                  <strong>Open kitchen package:</strong> Kitchen with breakfast
                  counter and dining link.
                </li>
                <li>
                  <strong>Kitchen renovation package:</strong> Replacing old
                  cabinets, counters and fittings.
                </li>
                <li>
                  <strong>Kitchen with full-home interiors:</strong> Kitchen
                  planned along with wardrobes, living room and ceilings.
                </li>
                <li>
                  <strong>Phase-wise plan:</strong> One complete design delivered
                  in stages to match your budget.
                </li>
              </ul>
              <p className="mt-3">
                Scope and specifications are agreed in writing before work
                begins, so you know exactly what is included.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Budget Priorities for the Best Kitchen
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>First: Services and waterproofing.</strong> Plumbing,
                  electrical points, gas and wet-area protection.
                </li>
                <li>
                  <strong>Second: Cabinet boxes and hardware.</strong> They
                  decide how long the kitchen lasts.
                </li>
                <li>
                  <strong>Third: Countertop and backsplash.</strong> Heat, stain
                  and water resistance matter daily.
                </li>
                <li>
                  <strong>Fourth: Chimney and ventilation.</strong> Clean air
                  makes cooking comfortable.
                </li>
                <li>
                  <strong>Fifth: Lighting.</strong> Task lighting improves safety
                  and ease.
                </li>
                <li>
                  <strong>Sixth: Shutter finish and colours.</strong> Choose for
                  durability and cleaning, then style.
                </li>
                <li>
                  <strong>Seventh: Decor and accessories.</strong> Handles, open
                  shelves and extras can be added later.
                </li>
              </ul>
              <p className="mt-3">
                Start with the free MTBOSS Budget Calculator on our website,
                then request a detailed quote after a site visit and design
                discussion.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Rampur Planning Notes for the Best Kitchen
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Monsoon humidity:</strong> Moisture-resistant boards,
                  sealed edges and ventilation protect cabinets.
                </li>
                <li>
                  <strong>Summer heat:</strong> Strong chimney, cross-ventilation
                  and heat-resistant surfaces improve comfort.
                </li>
                <li>
                  <strong>Winter:</strong> Warm lighting and closed storage keep
                  the kitchen cosy and tidy.
                </li>
                <li>
                  <strong>Dust:</strong> Closed cabinets, tight shutters and
                  easy-clean finishes reduce upkeep.
                </li>
                <li>
                  <strong>Heavy daily cooking:</strong> Frying and rotis call for
                  durable surfaces and a strong chimney.
                </li>
                <li>
                  <strong>Joint and extended families:</strong> Larger storage
                  and two-person working space suit bigger households.
                </li>
                <li>
                  <strong>Festival and wedding seasons:</strong> Finish kitchen
                  work well before guests and functions.
                </li>
                <li>
                  <strong>Pest prevention:</strong> Sealed gaps, closed storage
                  and good drainage help keep cockroaches and rodents out.
                </li>
                <li>
                  <strong>Society rules:</strong> Permissions, working hours and
                  material movement should be planned into the schedule.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                How MTBOSS Approaches a Modular Kitchen Project
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Step 1: Enquiry and discussion.</strong> You contact
                  MTBOSS through the website, phone or WhatsApp and share your
                  kitchen, cooking habits, style preferences and budget.
                </li>
                <li>
                  <strong>Step 2: Budget Calculator.</strong> The free Budget
                  Calculator on our website gives a starting estimate before the
                  site visit.
                </li>
                <li>
                  <strong>Step 3: Site visit and measurement.</strong> The team
                  studies the kitchen, takes measurements and notes walls,
                  windows, plumbing, wiring and ventilation. Share your locality
                  in Rampur, and the team will confirm arrangements.
                </li>
                <li>
                  <strong>Step 4: Cooking and storage review.</strong> You and
                  the team discuss how you cook, what you store and who uses the
                  kitchen.
                </li>
                <li>
                  <strong>Step 5: Layout and design.</strong> Layout and design
                  ideas are shared and refined with your feedback.
                </li>
                <li>
                  <strong>Step 6: 3D views.</strong> The kitchen is shown in 3D
                  so you can see the result before work starts.
                </li>
                <li>
                  <strong>Step 7: Itemised estimate.</strong> Current material
                  rates and a clear scope help prepare a realistic, item-wise
                  cost outline.
                </li>
                <li>
                  <strong>Step 8: Specifications and agreement.</strong> Scope,
                  materials, hardware, finishes, timeline and payment stages are
                  written down before work begins.
                </li>
                <li>
                  <strong>Step 9: Services and civil work.</strong> Plumbing,
                  electrical, waterproofing, tiling and flooring are completed
                  first.
                </li>
                <li>
                  <strong>Step 10: Cabinet fitting and installation.</strong>{" "}
                  Units, countertop, hardware, backsplash and lights are
                  installed in sequence.
                </li>
                <li>
                  <strong>Step 11: Appliance connection and finishing.</strong>{" "}
                  Chimney, hob and other appliances are fitted, and finishing
                  touches are completed.
                </li>
                <li>
                  <strong>Step 12: Inspection and handover.</strong> A final
                  walk-through and correction of small defects precede handover.
                </li>
                <li>
                  <strong>Step 13: After-handover support.</strong> Doorstep home
                  services and renovation support are available when you need
                  them.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Factors That Affect Modular Kitchen Cost in Rampur
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Kitchen size and layout:</strong> Larger or more
                  complex layouts need more material and work.
                </li>
                <li>
                  <strong>Number of units:</strong> Base, wall, tall and corner
                  units add up.
                </li>
                <li>
                  <strong>Carcass and shutter materials:</strong> Boards and
                  finishes vary widely in price.
                </li>
                <li>
                  <strong>Countertop material:</strong> Stone, quartz and tile
                  sit at different price levels.
                </li>
                <li>
                  <strong>Hardware and accessories:</strong> Channels, baskets
                  and pull-outs vary in quality and price.
                </li>
                <li>
                  <strong>Appliances and chimney:</strong> Choice of models
                  affects planning, and sometimes cabinet design.
                </li>
                <li>
                  <strong>Civil and services work:</strong> Plumbing, electrical,
                  tiling and waterproofing changes add to the scope.
                </li>
                <li>
                  <strong>Lighting and false ceiling:</strong> Simple designs
                  cost less than layered ones.
                </li>
                <li>
                  <strong>Custom features:</strong> Special storage and
                  made-to-measure items cost more.
                </li>
                <li>
                  <strong>Existing kitchen condition:</strong> Removal and repair
                  work add to the total.
                </li>
                <li>
                  <strong>Design changes:</strong> Changes after work starts can
                  add cost and delay.
                </li>
                <li>
                  <strong>Timeline:</strong> Faster schedules can affect cost.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Looking After Your Kitchen
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  Wipe spills, oil and water quickly, especially near the sink
                  and hob.
                </li>
                <li>
                  Avoid leaving wet cloths or utensils on cabinet surfaces.
                </li>
                <li>
                  Do not overload drawers beyond what the hardware is designed
                  for.
                </li>
                <li>Clean shutters with suitable cloths and mild cleaners.</li>
                <li>Keep the chimney filter clean.</li>
                <li>
                  Check and fix leaking taps and pipes under the sink early.
                </li>
                <li>Keep the kitchen ventilated while cooking.</li>
                <li>Report loose hinges or drawers early.</li>
                <li>
                  Keep food stored in sealed containers to discourage pests.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Common Kitchen Regrets to Avoid
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Picking colours first and layout later.</li>
                <li>
                  Saving on boards and hardware, then facing sagging drawers and
                  swollen edges.
                </li>
                <li>A chimney that is too weak for daily frying.</li>
                <li>Too few sockets and no space for new appliances.</li>
                <li>No place for heavy vessels and bulk groceries.</li>
                <li>A countertop that stains or burns easily.</li>
                <li>No task lighting over the counter.</li>
                <li>Skipping waterproofing and ventilation.</li>
                <li>Changing the design after cabinets are made.</li>
                <li>
                  Hiring separate agencies for civil, plumbing, carpentry and
                  tiling and managing them alone.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                What to Share at Your First Consultation
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Home details:</strong> Locality in Rampur, floor,
                  kitchen size and photos or floor plan if available.
                </li>
                <li>
                  <strong>Property stage:</strong> New, ready-to-move, resale or
                  renovation.
                </li>
                <li>
                  <strong>Cooking style:</strong> What you cook daily, how often
                  and how many people cook.
                </li>
                <li>
                  <strong>Family details:</strong> Number of members, children,
                  elders and guests.
                </li>
                <li>
                  <strong>Storage needs:</strong> Vessels, grains, appliances and
                  special items.
                </li>
                <li>
                  <strong>Appliances:</strong> Chimney, hob, oven, microwave,
                  fridge, dishwasher and others you plan to use.
                </li>
                <li>
                  <strong>Layout preferences:</strong> Open or closed kitchen,
                  dining link or utility area.
                </li>
                <li>
                  <strong>Budget range:</strong> The amount you are comfortable
                  spending, with any reserve.
                </li>
                <li>
                  <strong>Timeline:</strong> Move-in date or any festival or
                  event deadline.
                </li>
                <li>
                  <strong>Style preferences:</strong> Colours, finishes and
                  reference photos.
                </li>
                <li>
                  <strong>Vastu preferences:</strong> Any layout requirements.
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
                Why Choose MTBOSS for Modular Kitchen in Rampur
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Architect, interior designer and builder:</strong>{" "}
                  Design, interiors and construction coordinated together.
                </li>
                <li>
                  <strong>Civil and services under one roof:</strong> Plumbing,
                  electrical, tiling and waterproofing planned with the kitchen.
                </li>
                <li>
                  <strong>3D design before work:</strong> You see the kitchen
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
                  <strong>Single-team coordination:</strong> Civil, electrical,
                  ceiling, carpentry and finishing planned together, which helps
                  reduce delays and repeat work.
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
                Contact MTBOSS: Best Modular Kitchen in Rampur
              </h3>
              <p className="mb-3">
                Ready for a kitchen that lasts? Send your kitchen photos on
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
                  <strong>Q1. What makes a modular kitchen the best?</strong>
                  <br />
                  A good layout, strong boards and hardware, suitable countertop,
                  proper chimney and ventilation, coordinated services and a
                  clear written scope. Looks matter, but daily comfort and
                  durability matter more.
                </li>
                <li>
                  <strong>Q2. Does MTBOSS provide modular kitchens in Rampur?</strong>
                  <br />
                  MTBOSS Construction Private Limited is an architect, interior
                  designer and construction company that serves Moradabad and
                  Bareilly. Share your locality in Rampur and your requirement,
                  and the team will confirm availability and arrangements.
                </li>
                <li>
                  <strong>Q3. How do I compare two modular kitchen quotes?</strong>
                  <br />
                  Compare scope, board and hardware specifications, countertop,
                  services included, timeline and written terms, not just the
                  total amount. Use the scorecard above.
                </li>
                <li>
                  <strong>Q4. Which layout suits Indian cooking best?</strong>
                  <br />
                  L-shaped, U-shaped and parallel layouts work well for many
                  homes, with a strong chimney and good counter space near the
                  stove. The best choice depends on your kitchen size and habits.
                </li>
                <li>
                  <strong>Q5. Is hardware really that important?</strong>
                  <br />
                  Yes. Channels, hinges and baskets are used many times a day, so
                  their quality decides how smooth and lasting the kitchen feels.
                </li>
                <li>
                  <strong>Q6. Will I see the design before work starts?</strong>
                  <br />
                  Yes. Layouts and designs are shared and refined with your
                  feedback, with 3D views before execution, and scope and
                  specifications are written down before work begins.
                </li>
                <li>
                  <strong>Q7. How much does a modular kitchen cost in Rampur?</strong>
                  <br />
                  Cost depends on kitchen size and layout, materials, hardware,
                  countertop, appliances, civil work and finishes. Use the free
                  Budget Calculator on the MTBOSS website, or request a detailed
                  quote after a site visit.
                </li>
                <li>
                  <strong>Q8. How do I book a site visit?</strong>
                  <br />
                  Call or WhatsApp +91 94584 10866, or use the quote option on
                  mtboss.in, and share your location and kitchen photos.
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