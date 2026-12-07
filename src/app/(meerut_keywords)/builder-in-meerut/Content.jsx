import React from "react";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const th = "border border-gray-200 px-4 py-3 font-semibold";
const td = "border border-gray-200 px-4 py-3";
const h3 = "text-xl sm:text-2xl font-semibold text-gray-900 mb-3";
const ul = "list-disc list-inside space-y-2 ml-4";

const Table = ({ head, rows }) => (
  <div className="overflow-x-auto">
    <table className="w-full border border-gray-200 text-left text-sm sm:text-base">
      <thead className="bg-gray-100">
        <tr>
          {head.map((h) => (
            <th key={h} className={th}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j} className={td}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Bullets = ({ items }) => (
  <ul className={ul}>
    {items.map((item, i) => (
      <li key={i}>
        {Array.isArray(item) ? (
          <>
            <strong>{item[0]}</strong> {item[1]}
          </>
        ) : (
          item
        )}
      </li>
    ))}
  </ul>
);

const Section = ({ title, children }) => (
  <section>
    <h3 className={h3}>{title}</h3>
    {children}
  </section>
);

const faqs = [
  ["Q1. How do I choose a builder in Meerut?", "Check completed work, named team members, itemised estimates, materials written into the agreement, stage-wise payments, daily site supervision and after-handover support."],
  ["Q2. Does MTBOSS provide building services in Meerut?", "MTBOSS Construction Private Limited is a Moradabad-based architect, interior designer and construction company that serves Moradabad and Bareilly. Meerut clients can contact the team with their requirement, and the team will confirm availability and arrangements after discussion."],
  ["Q3. What is the difference between a builder and a contractor?", "A contractor usually executes a plan you provide. A design-build company like MTBOSS can handle design, engineering coordination and construction through one team where the project allows."],
  ["Q4. How much does it cost to build a house in Meerut?", "It depends on area, floors, foundation, design, material grade and finishing level, so a clear figure is given after discussion. Use the free Budget Calculator on the MTBOSS website, or request a detailed quote."],
  ["Q5. Will I see the design before construction starts?", "Yes. Layouts and 3D views are shared and refined with your feedback, and scope and specifications are written down before work begins."],
  ["Q6. How should payments be structured?", "Prefer payments tied to construction stages, with the schedule written in the agreement."],
  ["Q7. What should I send first to get a quote?", "Your locality, plot size and photos, requirement list, budget range and any existing plans."],
];

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            What to Check, What to Ask, What to Put in Writing
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section>
              <p>
                If you own a plot in Meerut and want to build on it, the builder
                you hire shapes everything: how the house feels, how long it
                lasts, how much you finally spend and how stressful the next year
                is. The right builder turns your plan into a safe, comfortable
                building. The wrong one turns it into delays, disputes and
                repairs.
              </p>
              <p className="mt-3">
                This guide explains the different kinds of builders, what a
                proper builder agreement should contain, how to compare offers
                and how MTBOSS works. It is written for owners, so it focuses on
                protecting your interest.
              </p>
              <p className="mt-3">
                MTBOSS Construction Private Limited is a Moradabad-based
                architect, interior designer and construction company that
                builds residential projects from affordable housing to luxury
                villas, serving Moradabad and Bareilly with quality work,
                transparent pricing and on-time delivery.
              </p>
            </section>

            <Section title="Builder, Developer or Contractor: Know the Difference">
              <Table
                head={["Aspect", "Contractor", "Developer", "Design-build company like MTBOSS"]}
                rows={[
                  ["What they do", "Execute a plan you provide", "Build projects on their own land and sell units", "Design, engineer and build on your plot"],
                  ["Plan source", "You or your architect", "Their standard plan", "Planned with you around your plot"],
                  ["Control", "You manage design and trades", "Limited to what they offer", "One team manages design and construction"],
                  ["Cost clarity", "Often lump-sum", "Fixed unit price", "Itemised, scope-based estimate"],
                  ["Best for", "Simple execution", "Buying a ready unit", "Owners who want a custom building from one team"],
                ]}
              />
            </Section>

            <Section title="MTBOSS Construction Private Limited">
              <Bullets
                items={[
                  "A Moradabad-based company offering construction services, doorstep home services, verified property transactions and building materials under one company.",
                  "Office at Harthala, Kanth Road, Behind KR Collection, near Domino's, Moradabad.",
                  "Serving Moradabad and Bareilly with residential projects from affordable housing to luxury villas.",
                  "A project gallery and blog on the website let prospective clients review completed work.",
                ]}
              />
            </Section>

            <Section title="Building Services Offered by MTBOSS for Meerut Clients">
              <Bullets
                items={[
                  ["Plot study and consultation:", "Understanding your land, family needs and budget."],
                  ["House construction:", "Independent houses, bungalows, duplexes and villas."],
                  ["Commercial construction:", "Shops, showrooms, offices and small commercial buildings."],
                  ["Extra floors and additions:", "Adding space after structural review."],
                  ["Renovation and remodelling:", "Repairs, layout changes and upgrades."],
                  ["Design and 3D views:", "See the building before construction starts."],
                  ["Structural and services coordination:", "Alignment of structure, electrical and plumbing."],
                  ["Itemised estimation:", "Cost outlines based on agreed specifications."],
                  ["Turnkey construction:", "Design, material, labour and finishing through one company where the project allows."],
                  ["Interior and exterior planning:", "Kitchens, wardrobes, ceilings and facade planned with the building."],
                  ["Waterproofing and repairs:", "Roof, bathroom and wall protection."],
                  ["Building materials:", "Cement, steel, bricks, tiles and more through the website's Shop Now section."],
                ]}
              />
              <p className="mt-3">
                Final scope for each project is discussed and confirmed with the
                MTBOSS team before work begins. Specialist items, such as
                detailed structural design, are coordinated with the relevant
                engineers.
              </p>
            </Section>

            <Section title="What a Good Builder Agreement Should Contain">
              <p className="mb-3">
                An agreement protects both sides. Before you sign, check that it
                covers:
              </p>
              <Bullets
                items={[
                  ["Scope of work:", "What is included, room by room and stage by stage."],
                  ["Specifications:", "Named brands and grades for cement, steel, bricks, tiles, paint, fittings and sanitaryware."],
                  ["Drawings:", "The approved plans and structural drawings attached."],
                  ["Schedule:", "Start date, stage-wise milestones and expected completion."],
                  ["Payment stages:", "Amounts tied to progress, not just to dates."],
                  ["Change process:", "How changes are requested, priced and approved."],
                  ["Exclusions:", "Items not included, stated plainly."],
                  ["Material rate changes:", "How price movements are handled."],
                  ["Site responsibilities:", "Who arranges water, electricity and storage on site."],
                  ["Inspection rights:", "Your right to visit and inspect at agreed times."],
                  ["Defect handling:", "How faults found after handover are fixed."],
                  ["Dispute process:", "Who to contact if something goes wrong."],
                ]}
              />
              <p className="mt-3">
                Ask the builder to explain each clause in plain language before
                you sign.
              </p>
            </Section>

            <Section title="The Team Behind a Dependable Build">
              <Table
                head={["Team member", "Role", "Why it matters to you"]}
                rows={[
                  ["Project head", "Direction and key decisions", "One accountable contact"],
                  ["Architect or designer", "Layout, elevation and 3D views", "A plan fitted to your plot"],
                  ["Structural engineer", "Foundation, columns, beams and slabs", "Safety and durability"],
                  ["Services coordinator", "Electrical, plumbing and drainage", "Fewer clashes on site"],
                  ["Estimator", "Itemised cost outline", "Transparent budget"],
                  ["Site engineer and supervisor", "Daily quality checks", "Work matches drawings"],
                  ["Skilled workforce", "Masons, bar benders, carpenters, electricians, plumbers, painters", "Workmanship"],
                  ["Purchase and store team", "Material ordering and tracking", "Fewer delays"],
                ]}
              />
            </Section>

            <Section title="Documents to Expect">
              <Bullets
                items={[
                  "Floor plans and elevation.",
                  "3D views.",
                  "Approval drawings.",
                  "Structural drawings.",
                  "Electrical and plumbing layouts.",
                  "Itemised estimate with quantities and rates.",
                  "Specification sheet.",
                  "Written agreement.",
                  "Progress reports.",
                  "Handover checklist.",
                  "Proper invoices.",
                ]}
              />
            </Section>

            <Section title="How to Check a Builder Before You Commit">
              <Bullets
                items={[
                  ["Completed projects:", "Ask to see real work similar to yours."],
                  ["Ongoing sites:", "Check supervision, cleanliness and safety."],
                  ["Company details:", "Confirm legal name, address and contact numbers."],
                  ["Team and roles:", "Know who designs, checks structure and supervises."],
                  ["Client references:", "Speak with past clients."],
                  ["Estimate clarity:", "Items, quantities, rates and brands should be named."],
                  ["Contract terms:", "Scope, schedule, payment stages and handover."],
                  ["After-handover support:", "Understand what help you get later."],
                  ["Communication:", "Notice how quickly and clearly they respond."],
                ]}
              />
            </Section>

            <Section title="Questions to Ask Any Builder">
              <Bullets
                items={[
                  "Who will manage my site every day?",
                  "Can I visit completed and ongoing projects?",
                  "What does the quote include and exclude?",
                  "Which brands and grades will be used?",
                  "Who designs and checks the structure?",
                  "How are payments linked to progress?",
                  "What happens if material prices change?",
                  "How do you handle delays and changes?",
                  "What support do I get after handover?",
                ]}
              />
            </Section>

            <Section title="Warning Signs of an Unreliable Builder">
              <Bullets
                items={[
                  "A final price promised without seeing your plot.",
                  "A lump-sum quote with no breakdown.",
                  "No named engineer or site contact.",
                  "Vague answers on materials.",
                  "No written agreement.",
                  "A large advance demanded early.",
                  "Unrealistic promises on time and cost.",
                  "Nothing to show from past work.",
                  "Pressure to sign quickly.",
                ]}
              />
            </Section>

            <Section title="What Builders Build: Project Types">
              <h4 className="text-lg font-semibold text-gray-900 mt-4 mb-2">Residential</h4>
              <Bullets
                items={[
                  ["Independent houses and bungalows:", "Plans with parking, garden and future expansion."],
                  ["Duplex houses:", "Efficient stairs, light and separation of spaces."],
                  ["Villas and farmhouses:", "Larger plans with outdoor living."],
                  ["Affordable homes:", "Practical layouts that make good use of budget."],
                  ["Extra floors:", "Adding space after checking the existing structure."],
                ]}
              />
              <h4 className="text-lg font-semibold text-gray-900 mt-4 mb-2">Commercial</h4>
              <Bullets
                items={[
                  ["Shops and showrooms:", "Frontage, display and storage."],
                  ["Offices:", "Reception, cabins and services."],
                  ["Mixed-use buildings:", "Shops below, homes above."],
                  ["Small complexes:", "Circulation, parking and facade."],
                ]}
              />
            </Section>

            <Section title="Stage-by-Stage Milestones You Can Track">
              <Table
                head={["Stage", "What should be done", "What you can check"]}
                rows={[
                  ["Design and approval", "Layout, elevation, structure and approvals", "Drawings and 3D views match your brief"],
                  ["Foundation", "Excavation, footing and plinth", "Depth, reinforcement and curing"],
                  ["Structure", "Columns, beams and slabs", "Alignment, steel and concrete quality"],
                  ["Brickwork", "Walls and openings", "Straightness and sizes"],
                  ["Services", "Electrical and plumbing conduits and pipes", "Points match the plan"],
                  ["Plaster and waterproofing", "Walls, roof and bathrooms", "Smoothness and protection"],
                  ["Flooring and finishing", "Tiles, doors, windows, paint and fittings", "Fit and finish"],
                  ["Handover", "Final inspection", "Checklist closed"],
                ]}
              />
              <p className="mt-3">
                Tie payments to these stages so that money follows progress.
              </p>
            </Section>

            <Section title="How Quality Is Controlled on Site">
              <Bullets
                items={[
                  "Drawing checks before work.",
                  "Material approvals through samples and specifications.",
                  "Stage inspections at each milestone.",
                  "Curing and basic testing for structural elements.",
                  "Site safety for workers and neighbours.",
                  "Change tracking with cost and time impact.",
                  "Progress updates through photos and visits.",
                  "Final inspection before handover.",
                ]}
              />
            </Section>

            <Section title="The MTBOSS Building Approach">
              <Bullets
                items={[
                  ["Listen first:", "Your needs and budget shape the brief."],
                  ["Study the plot:", "Facts guide design."],
                  ["Plan before building:", "Layout, structure and services are coordinated early."],
                  ["Show it in 3D:", "Judge the design before it is built."],
                  ["Estimate clearly:", "Itemised quotes with named specifications."],
                  ["Supervise closely:", "Quality is checked at every stage."],
                  ["Communicate regularly:", "Updates, not surprises."],
                  ["Support after handover:", "Questions are welcome."],
                ]}
              />
            </Section>

            <Section title="Choose Your Building Package">
              <Bullets
                items={[
                  ["Design-only package:", "Plans and 3D views for your own contractor."],
                  ["Grey structure package:", "Foundation to roof, where the project allows."],
                  ["Complete construction package:", "Structure plus finishing."],
                  ["Turnkey package:", "Design, material, labour and finishing through MTBOSS."],
                  ["Extra floor package:", "Adding floors after structural review."],
                  ["Renovation package:", "Repairs, remodelling and upgrades."],
                  ["Commercial package:", "Shops, offices and showrooms."],
                  ["Design and interior package:", "Building plus kitchens, wardrobes and ceilings."],
                  ["Phase-wise plan:", "Construction in stages to ease cash flow."],
                ]}
              />
              <p className="mt-3">
                Scope and specifications are agreed in writing before work
                begins, so you know exactly what is included.
              </p>
            </Section>

            <Section title="Budget Priorities for Owners">
              <Bullets
                items={[
                  ["First:", "Plot study and design."],
                  ["Second:", "Foundation and structure."],
                  ["Third:", "Cement, steel and bricks."],
                  ["Fourth:", "Waterproofing."],
                  ["Fifth:", "Electrical and plumbing."],
                  ["Sixth:", "Doors, windows and flooring."],
                  ["Seventh:", "Interiors and decor."],
                ]}
              />
              <p className="mt-3">
                Start with the free MTBOSS Budget Calculator on our website, then
                request a detailed quote after discussion of your project.
              </p>
            </Section>

            <Section title="Meerut Planning Notes for Owners">
              <Bullets
                items={[
                  ["Growing city:", "Plots, parking and future-ready design matter."],
                  ["Plot sizes and neighbours:", "Setbacks, light and privacy need planning."],
                  ["Summer heat:", "Orientation and cross-ventilation improve comfort."],
                  ["Cold, foggy winters:", "Sunlit living areas help."],
                  ["Monsoon rain:", "Drainage, waterproofing and slopes need early planning."],
                  ["Soil and foundation:", "Site conditions guide foundation design."],
                  ["Joint families:", "Flexible plans for future floors."],
                  ["Mixed-use plots:", "Shops below and homes above need careful planning."],
                  ["Approvals:", "Requirements depend on the plot and the relevant authority."],
                  ["Meerut enquiries:", "Meerut clients can reach MTBOSS by phone, WhatsApp or the website, and the team confirms project arrangements after discussion."],
                ]}
              />
            </Section>

            <Section title="How MTBOSS Runs a Project">
              <Bullets
                items={[
                  ["Step 1: Enquiry.", "Contact MTBOSS by phone, WhatsApp or website with your plot, needs and budget."],
                  ["Step 2: Budget Calculator.", "The free Budget Calculator on our website gives a starting estimate."],
                  ["Step 3: Plot details.", "Share papers, photos, measurements and your Meerut locality. The team will confirm arrangements."],
                  ["Step 4: Requirement review.", "We discuss rooms, floors, parking and future plans."],
                  ["Step 5: Concept layouts.", "Layouts are shared and refined with your feedback."],
                  ["Step 6: 3D views and elevation.", "See the building before work starts."],
                  ["Step 7: Approval drawings.", "Plans are prepared for submission to the relevant authority."],
                  ["Step 8: Structural and services design.", "Engineers align structure, electrical and plumbing."],
                  ["Step 9: Itemised estimate.", "Current rates and a clear scope produce a realistic item-wise cost outline."],
                  ["Step 10: Agreement.", "Scope, specifications, timeline and payment stages are written down."],
                  ["Step 11: Construction.", "Where MTBOSS builds the project, design and execution are coordinated with regular updates."],
                  ["Step 12: Finishing.", "Plaster, flooring, electrical, plumbing, painting and fittings are completed and inspected."],
                  ["Step 13: Handover.", "A final walk-through and correction of small defects precede handover."],
                ]}
              />
            </Section>

            <Section title="What Affects Building Cost in Meerut">
              <Bullets
                items={[
                  "Built-up area.",
                  "Number of floors.",
                  "Foundation type.",
                  "Design complexity.",
                  "Material grade.",
                  "Finishing level.",
                  "Plot access.",
                  "Approvals and consultants.",
                  "Timeline.",
                  "Changes during construction.",
                  "Market rates for cement and steel.",
                ]}
              />
            </Section>

            <Section title="Common Mistakes When Hiring a Builder">
              <Bullets
                items={[
                  "Choosing only the lowest quote.",
                  "Accepting a lump-sum price with no breakdown.",
                  "Starting before design and approvals are settled.",
                  "Leaving materials and brands unwritten.",
                  "Paying a large advance without written terms.",
                  "Ignoring waterproofing and drainage.",
                  "Changing the design after the structure is built.",
                  "Managing every trade separately without a coordinator.",
                ]}
              />
            </Section>

            <Section title="What to Share at Your First Consultation">
              <Bullets
                items={[
                  ["Plot details:", "Locality in Meerut, size, shape, direction and road width."],
                  "Ownership papers.",
                  "Project type.",
                  "Requirement list.",
                  "Family or business details.",
                  "Existing building drawings and photos, if any.",
                  "Budget range.",
                  "Timeline.",
                  "Vastu preferences.",
                  "Approval status.",
                ]}
              />
            </Section>

            <Section title="More MTBOSS Services for Homeowners">
              <Bullets
                items={[
                  ["Construction and renovation:", "New homes, extra floors, remodelling, repairs and waterproofing."],
                  ["Property services:", "Verified property buying, selling and renting."],
                  ["Doorstep home services:", "Electrician, plumber, AC repair, pest control, painter and carpenter services."],
                  ["Building materials:", "Cement, steel, bricks, tiles and more through the Shop Now section of the website."],
                ]}
              />
            </Section>

            <Section title="Why Consider MTBOSS as Your Builder">
              <Bullets
                items={[
                  ["Architect, interior designer and builder:", "Design, interiors and construction coordinated together."],
                  ["Team approach:", "Design, civil, electrical, ceiling, carpentry and finishing planned together, which helps reduce delays and repeat work."],
                  ["Construction know-how:", "Designs shaped by how buildings are actually built."],
                  "3D design before work.",
                  "Free Budget Calculator.",
                  ["Transparent estimates:", "Written, itemised quotes with scope and specifications stated clearly."],
                  ["Residential range:", "From affordable homes to luxury villas under one company."],
                  ["Engineering-led approach:", "Engineering excellence, transparent pricing and on-time delivery."],
                  ["Visible track record:", "A project gallery and blog on our website."],
                ]}
              />
            </Section>

            <Section title="Contact MTBOSS: Builder Enquiries from Meerut">
              <p className="mb-3">
                Want a builder who plans first and builds second? Send your plot
                photos and details on WhatsApp or call today.
              </p>
              <ul className={ul}>
                <li>
                  <strong>Website:</strong>{" "}
                  <a href="https://www.mtboss.in" className="text-blue-600 underline" target="_blank" rel="noopener noreferrer">
                    www.mtboss.in
                  </a>
                </li>
                <li>
                  <strong>Phone:</strong>{" "}
                  <a href="tel:+919458410866" className="text-blue-600 underline">
                    +91 94584 10866
                  </a>
                </li>
                <li>
                  <strong>WhatsApp:</strong>{" "}
                  <a href="https://wa.me/9458410866" className="text-blue-600 underline" target="_blank" rel="noopener noreferrer">
                    https://wa.me/9458410866
                  </a>
                </li>
                <li>
                  <strong>Email:</strong>{" "}
                  <a href="mailto:mtboss2016@gmail.com" className="text-blue-600 underline">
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
                  <a href="https://www.mtboss.in/quick/architecture-interior" className="text-blue-600 underline" target="_blank" rel="noopener noreferrer">
                    Architecture and interior
                  </a>{" "}
                  |{" "}
                  <a href="https://www.mtboss.in/calculator" className="text-blue-600 underline" target="_blank" rel="noopener noreferrer">
                    Budget calculator
                  </a>{" "}
                  |{" "}
                  <a href="https://www.mtboss.in/FeaturedProjects/ProjectGallery" className="text-blue-600 underline" target="_blank" rel="noopener noreferrer">
                    Project gallery
                  </a>
                </li>
              </ul>
              <p className="mt-3">
                Free Quote: Use the &ldquo;Get a Construction Quote&rdquo; option
                on the website, or contact the team directly by phone or
                WhatsApp.
              </p>
            </Section>

            <Section title="Frequently Asked Questions (FAQs)">
              <ul className={ul}>
                {faqs.map(([q, a]) => (
                  <li key={q}>
                    <strong>{q}</strong>
                    <br />
                    {a}
                  </li>
                ))}
              </ul>
            </Section>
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