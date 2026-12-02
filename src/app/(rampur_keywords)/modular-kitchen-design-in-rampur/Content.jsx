import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            Layouts, Colours and Finishes That Look Good and Work Hard
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section>
              <p>
                A kitchen design is more than a pretty picture. It decides how
                many steps you take while cooking, how easily you find a spice
                jar, whether two people can work together, how the room handles
                smoke and steam, and how the space feels when guests walk
                through.
              </p>
              <p className="mt-3">
                A well-designed kitchen feels effortless. A badly designed one,
                however expensive, feels like a daily obstacle course.
              </p>
              <p className="mt-3">
                Good modular kitchen design in Rampur combines two things: a
                layout built around your cooking habits and a look that suits
                your home. The layout comes first. Colours, shutters, handles,
                backsplash and lighting come next, chosen to support the layout
                and not to hide its weaknesses.
              </p>
              <p className="mt-3">
                This page walks through the design decisions that matter and
                shows how MTBOSS approaches them. MTBOSS Construction Private
                Limited is a Moradabad-based architect, interior designer and
                construction company that builds residential projects from
                affordable housing to luxury villas, serving Moradabad and
                Bareilly with quality work, transparent pricing and on-time
                delivery.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Kitchen Design Styles at a Glance
              </h3>
              <p className="mb-3">
                The table summarises common kitchen design styles and who they
                suit.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Style
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Look and feel
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Suits
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Modern minimal
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Clean lines, plain shutters, hidden storage
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Compact flats, contemporary homes
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Contemporary
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Mix of colours, textures and lighting
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Most urban homes
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Classic
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Panelled shutters, warm tones, decorative handles
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Traditional and larger homes
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Indian contemporary
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Warm colours with practical storage and strong cooking
                        zones
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Families who cook heavily every day
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Open and social
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Breakfast counter, island, visible from living area
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Homes that love entertaining
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Handleless
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Smooth fronts with integrated grips
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Modern, minimal designs
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Two-tone
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Combination of light and dark or wood and solid colours
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Adding depth without clutter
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
                Modular Kitchen Design Services Offered by MTBOSS for Rampur
                Clients
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Site visit and measurement:</strong> Checking size,
                  walls, windows, plumbing, electrical points and ventilation.
                </li>
                <li>
                  <strong>Design brief discussion:</strong> Understanding how you
                  cook, store and live.
                </li>
                <li>
                  <strong>Layout planning:</strong> Positioning the stove, sink,
                  fridge, chimney and storage.
                </li>
                <li>
                  <strong>Concept and 3D views:</strong> Visual designs so you
                  can see the kitchen before work starts.
                </li>
                <li>
                  <strong>Colour and finish selection:</strong> Shutters,
                  countertop, backsplash and handles chosen as a set.
                </li>
                <li>
                  <strong>Cabinet and storage design:</strong> Base, wall, tall
                  and corner units with lofts.
                </li>
                <li>
                  <strong>Lighting design:</strong> Task, ambient and accent
                  lighting planned together.
                </li>
                <li>
                  <strong>Appliance integration:</strong> Chimney, hob, oven,
                  microwave, fridge and dishwasher built into the design.
                </li>
                <li>
                  <strong>Plumbing, electrical and waterproofing:</strong>{" "}
                  Services planned and executed before cabinets are fitted.
                </li>
                <li>
                  <strong>Flooring and wall tiling:</strong> Surfaces that match
                  the design and handle daily use.
                </li>
                <li>
                  <strong>False ceiling and painting:</strong> Finishes that tie
                  the kitchen to the rest of the home.
                </li>
                <li>
                  <strong>Kitchen renovation design:</strong> Updating an old
                  kitchen without rebuilding the whole home.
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
                and MTBOSS plans the design around them.
              </p>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Step One: Write Your Design Brief
              </h3>
              <p className="mb-3">
                Before you look at colours and finishes, answer these questions.
                Your answers guide every design decision.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Who cooks, and how often?</strong> One cook or two,
                  daily or occasionally.
                </li>
                <li>
                  <strong>What do you cook?</strong> Heavy frying and tadka need
                  different planning from light cooking.
                </li>
                <li>
                  <strong>How much do you store?</strong> Vessels, grains,
                  spices, appliances and bulk groceries.
                </li>
                <li>
                  <strong>Which appliances do you use?</strong> Mixer, microwave,
                  oven, air fryer, dishwasher, water purifier.
                </li>
                <li>
                  <strong>Open or closed?</strong> Do you want the kitchen
                  visible from the living area?
                </li>
                <li>
                  <strong>Who else uses it?</strong> Children, elders, helpers or
                  guests.
                </li>
                <li>
                  <strong>What bothers you in your current kitchen?</strong>{" "}
                  Common complaints become design goals.
                </li>
                <li>
                  <strong>What style do you like?</strong> Share photos, colours
                  and references.
                </li>
                <li>
                  <strong>What is your budget range?</strong> Design choices
                  should match it.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Layout Design Ideas by Space
              </h3>
              <p className="mb-3">
                The table summarises design ideas for different kitchen spaces.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Space
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Design idea
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Why it works
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Narrow kitchen
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Parallel or straight layout with tall units
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Uses height and keeps walking space clear
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Small square kitchen
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        L-shaped layout with corner pull-outs
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Makes use of corners
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Medium kitchen
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        L-shaped or U-shaped with breakfast counter
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Gives storage and seating
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Large kitchen
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        U-shaped or island layout
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Plenty of counter and storage
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Kitchen with a window on the cooking wall
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Keep the hob away from the window, plan a chimney route
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Safe and well ventilated
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Kitchen opening to the dining area
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Peninsula or breakfast counter
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Smooth serving and social cooking
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Old kitchen being renovated
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Replace cabinets within the existing layout
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Controls cost and avoids major civil work
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Colour Combinations That Work
              </h3>
              <p className="mb-3">
                A kitchen sees heat, steam and daily wear, so colour choices
                should look good and stay easy to clean.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Combination
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Feel
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Good to know
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        White and wood
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Fresh and warm
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Light surfaces show stains, so choose a durable finish
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Grey and white
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Modern and neutral
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Pairs well with steel appliances
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Beige and brown
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Warm and traditional
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Hides daily wear well
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Navy or green with light tones
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Rich and bold
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Use on base units or one wall to avoid heaviness
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Black and wood
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Premium and dramatic
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Needs good lighting in small kitchens
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Pastel shades
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Soft and cheerful
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Suits small kitchens and homes with children
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Two-tone base and wall units
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Balanced and layered
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Dark base with light wall units keeps the room open
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h4 className="text-lg font-semibold text-gray-900 mt-4 mb-2">
                Tips for choosing colours:
              </h4>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Light colours make small kitchens feel bigger.</li>
                <li>
                  Dark colours work better on lower units than on every surface.
                </li>
                <li>Check samples in daylight and evening light.</li>
                <li>
                  Match countertop, backsplash and shutter tones so they feel
                  like one design.
                </li>
                <li>Keep two or three main colours and one accent.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Shutter and Handle Design
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Laminate shutters:</strong> A practical choice with
                  many colours and textures.
                </li>
                <li>
                  <strong>Acrylic and glossy finishes:</strong> Bright and
                  reflective, but fingerprints and scratches need care.
                </li>
                <li>
                  <strong>Membrane and PU finishes:</strong> Smooth surfaces with
                  a classic or premium look.
                </li>
                <li>
                  <strong>Veneer and wood-look finishes:</strong> Natural warmth
                  for classic and contemporary kitchens.
                </li>
                <li>
                  <strong>Matte vs gloss:</strong> Matte hides marks better,
                  gloss reflects more light.
                </li>
                <li>
                  <strong>Profile handles and handleless designs:</strong> Clean
                  modern lines, but make sure grips are easy to use.
                </li>
                <li>
                  <strong>Traditional handles:</strong> Add character and are
                  easy to replace later.
                </li>
                <li>
                  <strong>Consistency:</strong> Handles, hinges and edges should
                  match the overall style.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Countertop and Backsplash Design
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Countertop material:</strong> Granite, quartz,
                  engineered stone and tile each have different looks, heat
                  tolerance and cleaning needs.
                </li>
                <li>
                  <strong>Edge profile and thickness:</strong> Affect the look
                  and the feel of the kitchen.
                </li>
                <li>
                  <strong>Backsplash tiles:</strong> Plain, patterned or textured
                  tiles add personality and protect walls.
                </li>
                <li>
                  <strong>Glass or panel backsplash:</strong> Easy to wipe and
                  modern in look.
                </li>
                <li>
                  <strong>Joint planning:</strong> Fewer joints around the hob
                  and sink help cleaning.
                </li>
                <li>
                  <strong>Contrast or match:</strong> Choose whether the
                  backsplash blends in or stands out.
                </li>
                <li>
                  <strong>Easy-clean priority:</strong> Oil and splashes are part
                  of daily cooking, so durability matters.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Storage Design That Looks Neat
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Tall units:</strong> Store grains, packets and bottles
                  in a clean vertical block.
                </li>
                <li>
                  <strong>Deep drawers:</strong> Hold heavy vessels at a
                  comfortable height.
                </li>
                <li>
                  <strong>Corner solutions:</strong> Carousels and pull-outs turn
                  dead corners into storage.
                </li>
                <li>
                  <strong>Open shelves:</strong> Display a few items, but avoid
                  clutter.
                </li>
                <li>
                  <strong>Closed cabinets:</strong> Hide everyday mess and reduce
                  dust.
                </li>
                <li>
                  <strong>Appliance garages:</strong> Keep mixers and toasters
                  tidy.
                </li>
                <li>
                  <strong>Masala and bottle pull-outs:</strong> Put daily items
                  near the stove.
                </li>
                <li>
                  <strong>Loft cabinets:</strong> Use height for rarely used
                  items.
                </li>
                <li>
                  <strong>Planned gaps:</strong> Leave space for new appliances
                  and future needs.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Lighting Design for a Kitchen
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Task lighting:</strong> Bright, even light under wall
                  units so counters are clear.
                </li>
                <li>
                  <strong>Ambient lighting:</strong> Ceiling lights that fill the
                  kitchen without glare.
                </li>
                <li>
                  <strong>Accent lighting:</strong> Soft light in open shelves,
                  niches or toe-kick areas.
                </li>
                <li>
                  <strong>Warm vs cool tones:</strong> Neutral or slightly cool
                  light suits work areas, warm light suits dining links.
                </li>
                <li>
                  <strong>Switches and dimmers:</strong> Separate controls for
                  different lighting layers.
                </li>
                <li>
                  <strong>Shadow control:</strong> Place lights so you do not
                  cook in your own shadow.
                </li>
                <li>
                  <strong>Wiring plan:</strong> Fixed before ceilings and
                  cabinets are finished.
                </li>
                <li>
                  <strong>Heat-safe placement:</strong> Fittings near the hob
                  should suit the conditions.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Open vs Closed Kitchen Design
              </h3>
              <p className="mb-3">
                The table compares open and closed kitchen designs.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Feature
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Open kitchen
                      </th>
                      <th className="border border-gray-200 px-4 py-3 font-semibold">
                        Closed kitchen
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Look
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Spacious and social
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Private and contained
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Odour and smoke
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Needs a powerful chimney and good ventilation
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Easier to contain
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Noise
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Carries into the living area
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Stays inside
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Storage
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Needs neat, closed storage
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Can have more open working clutter
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Best for
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Smaller homes wanting an open feel, social cooks
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Heavy daily cooking, joint families
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 px-4 py-3">
                        Compromise
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Glass partition or sliding door
                      </td>
                      <td className="border border-gray-200 px-4 py-3">
                        Pass-through window to the dining area
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Kitchen Design for Different Homes
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Small flats:</strong> Straight or L-shaped layouts,
                  tall units, light colours and smart corners.
                </li>
                <li>
                  <strong>2 BHK and 3 BHK homes:</strong> L-shaped or U-shaped
                  designs with a utility link and dining connection.
                </li>
                <li>
                  <strong>Independent houses and villas:</strong> Larger layouts,
                  islands, pantries and separate wet and dry zones.
                </li>
                <li>
                  <strong>Joint families:</strong> More storage, bigger counters,
                  a strong chimney and space for two cooks.
                </li>
                <li>
                  <strong>Rented homes:</strong> Lighter, budget-friendly design
                  upgrades with limited civil work.
                </li>
                <li>
                  <strong>Renovations:</strong> Fresh cabinets, countertop and
                  lighting within the existing layout.
                </li>
                <li>
                  <strong>Cafes and commercial kitchens:</strong> Durable
                  materials and workflow-led layouts.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3">
                Choose Your Modular Kitchen Design Package
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Essential design package:</strong> Base and wall units
                  with basic hardware and countertop.
                </li>
                <li>
                  <strong>Storage-focused design package:</strong> Tall units,
                  pull-outs and organisers for heavy users.
                </li>
                <li>
                  <strong>Complete kitchen design package:</strong> Cabinets,
                  countertop, backsplash, lighting, tiling and plumbing
                  coordination.
                </li>
                <li>
                  <strong>Kitchen and utility design package:</strong> Main
                  kitchen plus wash area and store.
                </li>
                <li>
                  <strong>Open kitchen design package:</strong> Kitchen with
                  breakfast counter and dining link.
                </li>
                <li>
                  <strong>Kitchen renovation design package:</strong> Updating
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
                Budget Priorities for Kitchen Design
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>First: Layout, services and waterproofing.</strong> A
                  good plan and safe services come first.
                </li>
                <li>
                  <strong>Second: Cabinet boxes and hardware.</strong> They
                  decide how long the design lasts.
                </li>
                <li>
                  <strong>Third: Countertop and backsplash.</strong> Heat, stain
                  and water resistance matter daily.
                </li>
                <li>
                  <strong>Fourth: Chimney and ventilation.</strong> Clean air
                  makes the kitchen comfortable.
                </li>
                <li>
                  <strong>Fifth: Lighting.</strong> Good lighting lifts the
                  entire design.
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
                Rampur Design Notes for Modular Kitchens
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Monsoon humidity:</strong> Moisture-resistant boards,
                  sealed edges and ventilation protect cabinets.
                </li>
                <li>
                  <strong>Summer heat:</strong> Light colours, cross-ventilation
                  and a strong chimney improve comfort.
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
                  durable surfaces and good smoke control.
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
                How MTBOSS Approaches a Modular Kitchen Design Project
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
                  <strong>Step 4: Design brief.</strong> You and the team discuss
                  how you cook, what you store and the style you like.
                </li>
                <li>
                  <strong>Step 5: Layout and concept.</strong> Layout and design
                  ideas are shared and refined with your feedback.
                </li>
                <li>
                  <strong>Step 6: 3D views.</strong> The kitchen is shown in 3D
                  so you can see layout, colours and finishes before work starts.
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
                Factors That Affect Modular Kitchen Design Cost in Rampur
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
                  <strong>Countertop and backsplash:</strong> Stone, quartz,
                  tile and glass sit at different price levels.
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
                Common Kitchen Design Mistakes to Avoid
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  Choosing finishes and colours before fixing the layout.
                </li>
                <li>
                  Following photos without checking your kitchen&apos;s size and
                  light.
                </li>
                <li>
                  Ignoring the work triangle and ending up with long walking
                  paths.
                </li>
                <li>Using too many colours, textures and patterns.</li>
                <li>
                  Picking glossy finishes without thinking about fingerprints and
                  cleaning.
                </li>
                <li>
                  Placing the chimney and hob without planning the duct route.
                </li>
                <li>Skipping task lighting over the counter.</li>
                <li>Planning too few sockets and no appliance points.</li>
                <li>
                  Forgetting heavy-vessel storage and corner solutions.
                </li>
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
                  <strong>Style preferences:</strong> Colours, finishes and
                  reference photos.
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
                Why Choose MTBOSS for Modular Kitchen Design in Rampur
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Architect, interior designer and builder:</strong>{" "}
                  Design, interiors and construction coordinated together.
                </li>
                <li>
                  <strong>Design that respects services:</strong> Layouts planned
                  around plumbing, electrical and ventilation realities.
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
                Contact MTBOSS: Modular Kitchen Design in Rampur
              </h3>
              <p className="mb-3">
                Ready to see your kitchen in 3D? Send your kitchen photos on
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
                  <strong>Q1. What does modular kitchen design include?</strong>
                  <br />
                  It usually covers layout planning, cabinet design, colours and
                  finishes, countertop and backsplash, hardware, lighting and the
                  plumbing and electrical planning needed to support them. The
                  exact scope is written in the agreement.
                </li>
                <li>
                  <strong>Q2. Does MTBOSS provide modular kitchen design in
                  Rampur?</strong>
                  <br />
                  MTBOSS Construction Private Limited is an architect, interior
                  designer and construction company that serves Moradabad and
                  Bareilly. Share your locality in Rampur and your requirement,
                  and the team will confirm availability and arrangements.
                </li>
                <li>
                  <strong>Q3. Which kitchen layout is best for a small
                  kitchen?</strong>
                  <br />
                  Straight, L-shaped and parallel layouts with tall units and
                  smart corner storage work well. The best choice depends on your
                  kitchen&apos;s size and door and window positions.
                </li>
                <li>
                  <strong>Q4. Which colours are best for a modular kitchen?</strong>
                  <br />
                  Light colours open up small kitchens, while darker tones work
                  well on base units or accent areas. Pick durable, easy-clean
                  finishes and check samples in real light.
                </li>
                <li>
                  <strong>Q5. Should I choose an open or closed kitchen?</strong>
                  <br />
                  Open kitchens feel social and spacious but need strong
                  ventilation, while closed kitchens contain smoke and noise
                  better. The team can suggest the right option for your cooking
                  style.
                </li>
                <li>
                  <strong>Q6. Will I see the design before work starts?</strong>
                  <br />
                  Yes. Layouts and designs are shared and refined with your
                  feedback, with 3D views before execution, and scope and
                  specifications are written down before work begins.
                </li>
                <li>
                  <strong>Q7. How much does modular kitchen design cost in
                  Rampur?</strong>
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