import React from "react";
import Link from "next/link";
import LandingEnquiry from "../../components/home/LandingEnquiry";

const linkClass = "text-blue-600 underline";
const h2Class = "text-xl sm:text-2xl font-semibold text-gray-900 mb-3";
const h3Class = "text-lg sm:text-xl font-semibold text-gray-900 mt-4 mb-2";
const ulClass = "list-disc list-inside space-y-1 ml-4";
const btnPrimary =
  "inline-block rounded bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700";
const btnOutline =
  "inline-block rounded border border-blue-600 px-5 py-2 font-semibold text-blue-600 hover:bg-blue-50";

const L = ({ href, children }) => (
  <Link href={href} className={linkClass}>
    {children}
  </Link>
);

const architectGroups = [
  {
    title: "Architect Services",
    links: [
      ["Architect in Moradabad", "/architect-in-moradabad"],
      ["Best Architect in Moradabad", "/best-architect-in-moradabad"],
      ["Top Architect in Moradabad", "/top-architect-in-moradabad"],
      ["Affordable Architect in Moradabad", "/affordable-architect-in-moradabad"],
      ["Architect Near Me in Moradabad", "/architect-near-me-in-moradabad"],
      ["Architect Company in Moradabad", "/architect-company-in-moradabad"],
      ["Architect Firm in Moradabad", "/architect-firm-in-moradabad"],
      ["Best Architect Firm in Moradabad", "/best-architect-firm-moradabad"],
      ["Architect Consultant in Moradabad", "/architect-consultant-in-moradabad"],
      ["Structural Architect in Moradabad", "/structural-architect-in-moradabad"],
      ["Architect Fees in Moradabad", "/architect-fees-in-moradabad"],
      ["Architect Contact Number in Moradabad", "/architect-contact-number-moradabad"],
    ],
  },
  {
    title: "Residential Architecture",
    links: [
      ["Residential Architect in Moradabad", "/residential-architect-in-moradabad"],
      ["Architect for Home Design in Moradabad", "/architect-for-home-design-moradabad"],
      ["Architect for Villa in Moradabad", "/architect-for-villa-moradabad"],
      ["Architect for Bungalow in Moradabad", "/architect-for-bungalow-moradabad"],
    ],
  },
  {
    title: "Commercial and Institutional Architecture",
    links: [
      ["Commercial Architect in Moradabad", "/commercial-architect-in-moradabad"],
      ["Architect for Office Building in Moradabad", "/architect-for-office-building-moradabad"],
      ["Architect for Showroom in Moradabad", "/architect-for-showroom-moradabad"],
      ["Architect for Hotel in Moradabad", "/architect-for-hotel-in-moradabad"],
      ["Architect for Hospital in Moradabad", "/architect-for-hospital-in-moradabad"],
      ["Architect for School in Moradabad", "/architect-for-school-in-moradabad"],
      ["Architect for College in Moradabad", "/architect-for-college-moradabad"],
      ["Architect for Hostel in Moradabad", "/architect-for-hostel-moradabad"],
      ["Architect for Factory in Moradabad", "/architect-for-factory-moradabad"],
      ["Architect for Petrol Pump in Moradabad", "/architect-for-petrol-pump-moradabad"],
    ],
  },
];

const interiorGroups = [
  {
    title: "Interior Designer Services",
    links: [
      ["Interior Designer in Moradabad", "/interior-designer-in-moradabad"],
      ["Best Interior Designer in Moradabad", "/best-interior-designer-in-moradabad"],
      ["Top Interior Designer in Moradabad", "/top-interior-designer-moradabad"],
      ["Luxury Interior Designer in Moradabad", "/luxury-interior-designer-moradabad"],
      ["Interior Designer Near Me in Moradabad", "/interior-designer-near-me-moradabad"],
      ["Interior Design Company in Moradabad", "/interior-design-company-moradabad"],
      ["Interior Designing Firm in Moradabad", "/interior-designing-firm-moradabad"],
      ["Interior Design Consultant in Moradabad", "/interior-design-consultant-moradabad"],
      ["Interior Decorator in Moradabad", "/interior-decorator-in-moradabad"],
      ["Interior Design Cost in Moradabad", "/interior-design-cost-in-moradabad"],
      ["Interior Designer Contact Number in Moradabad", "/interior-designer-contact-number-moradabad"],
    ],
  },
  {
    title: "Home Interiors",
    links: [
      ["Home Interior Designer in Moradabad", "/home-interior-designer-moradabad"],
      ["Interior Designer for Home in Moradabad", "/interior-designer-for-home-in-moradabad"],
      ["Home Interior Renovation in Moradabad", "/home-interior-renovation-moradabad"],
      ["Interior Designer for Living Room in Moradabad", "/interior-designer-for-living-room-moradabad"],
      ["Interior Designer for Bedroom in Moradabad", "/interior-designer-for-bedroom-moradabad"],
      ["Interior Designer for Kitchen in Moradabad", "/interior-designer-for-kitchen-moradabad"],
      ["Modular Interior Design in Moradabad", "/modular-interior-design-moradabad"],
    ],
  },
  {
    title: "Commercial Interiors",
    links: [
      ["Interior Designer for Office in Moradabad", "/interior-designer-for-office-moradabad"],
      ["Interior Designer for Showroom in Moradabad", "/interior-designer-for-showroom-moradabad"],
      ["Interior Designer for Restaurant in Moradabad", "/interior-designer-for-restaurant-in-moradabad"],
      ["Interior Designer for Hotel in Moradabad", "/interior-designer-for-hotel-moradabad"],
      ["Interior Designer for Hospital in Moradabad", "/interior-designer-for-hospital-moradabad"],
    ],
  },
];

const LinkGroups = ({ groups }) =>
  groups.map((group) => (
    <div key={group.title}>
      <h3 className={h3Class}>{group.title}</h3>
      <ul className={ulClass}>
        {group.links.map(([label, href]) => (
          <li key={href}>
            <L href={href}>{label}</L>
          </li>
        ))}
      </ul>
    </div>
  ));

const Content = () => {
  return (
    <div className="min-h-screen bg-white pt-0">
      <div className="flex flex-col lg:flex-row">
        {/* Content Section */}
        <div className="flex-1 px-4 sm:px-8 md:px-16 py-12 order-1 lg:order-1">
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-bold mb-8 text-gray-900">
            Architect and Interior Designer in Moradabad
          </h2>

          <div className="space-y-6 text-gray-700 leading-relaxed max-w-4xl">
            <section className="space-y-4">
              <p>
                Looking for a reliable architect and interior designer in
                Moradabad? MTBOSS plans your building and designs your interiors
                as one project, so the floor plan, finishes and budget all work
                together. Whether you are building a new house, buying a flat,
                renovating an old home or setting up a shop, our team takes you
                from the first sketch to the final handover.
              </p>
              <p>
                Our office is on Kanth Road, Harthala, Moradabad. Share your
                plot or flat details and we will give you a design plan,
                material list and estimate before any work begins.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="https://wa.me/919458410866"
                  className={btnPrimary}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Book Free Consultation
                </a>
                <a
                  href="https://wa.me/919458410866"
                  className={btnOutline}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp Us
                </a>
              </div>
            </section>

            <section>
              <h2 className={h2Class}>
                Why Hire One Architect and Interior Designer in Moradabad
              </h2>
              <p className="mb-3">
                Most people hire an architect for the plan, a separate designer
                for the interiors and a contractor for the work. These three
                rarely coordinate, and you pay for it in changed walls, shifted
                electrical points, wasted space and extra cost.
              </p>
              <p className="mb-3">
                When one team handles both architecture and interiors:
              </p>
              <ul className={ulClass}>
                <li>Kitchen, wardrobe and TV unit positions are planned before the walls are built</li>
                <li>Electrical, plumbing and lighting points match the final furniture layout</li>
                <li>False ceiling height and structure are decided together</li>
                <li>Materials and finishes stay consistent from exterior to interior</li>
                <li>You deal with one team and one point of accountability</li>
              </ul>
              <p className="mt-3">
                The result is a home that looks right, works well every day and
                stays within the budget fixed at the start.
              </p>
            </section>

            <section>
              <h2 className={h2Class}>Architecture Services in Moradabad</h2>
              <p>
                Our <L href="/architect-in-moradabad">architect in Moradabad</L>{" "}
                team covers everything from a small house plan to a large
                commercial building.
              </p>

              <h3 className={h3Class}>House Planning and Floor Plans</h3>
              <p>
                Practical layouts based on your plot size, direction, family
                size and daily routine. Every room is planned for light,
                ventilation, movement and storage. See our{" "}
                <L href="/architect-for-home-design-moradabad">
                  architect for home design in Moradabad
                </L>{" "}
                service.
              </p>

              <h3 className={h3Class}>3D Elevation Design</h3>
              <p>
                See your home&apos;s exterior before construction starts. We
                help you finalise the front look, colours, materials, balcony
                and parapet details.
              </p>

              <h3 className={h3Class}>Villa and Bungalow Design</h3>
              <p>
                Spacious layouts with proper circulation, parking, gardens and
                outdoor spaces. Learn more about our{" "}
                <L href="/architect-for-villa-moradabad">
                  architect for villa in Moradabad
                </L>{" "}
                and{" "}
                <L href="/architect-for-bungalow-moradabad">
                  architect for bungalow in Moradabad
                </L>{" "}
                services.
              </p>

              <h3 className={h3Class}>Vastu-Friendly Planning</h3>
              <p>
                We plan layouts with Vastu principles in mind without
                compromising space use or comfort.
              </p>

              <h3 className={h3Class}>Commercial Architecture</h3>
              <p>
                As a{" "}
                <L href="/commercial-architect-in-moradabad">
                  commercial architect in Moradabad
                </L>
                , we design offices, showrooms, hotels, hospitals, schools,
                colleges, hostels, factories and petrol pumps, with layouts
                built around customer flow and daily operations.
              </p>

              <h3 className={h3Class}>Structural and Site Coordination</h3>
              <p>
                Our drawings are prepared with structural and site requirements
                in mind, so the design can be built exactly as drawn. Read about
                our{" "}
                <L href="/structural-architect-in-moradabad">
                  structural architect in Moradabad
                </L>{" "}
                service.
              </p>
            </section>

            <section>
              <h2 className={h2Class}>Interior Design Services in Moradabad</h2>
              <p>
                Our{" "}
                <L href="/interior-designer-in-moradabad">
                  interior designer in Moradabad
                </L>{" "}
                team designs homes, shops and offices that are stylish,
                practical and within budget.
              </p>

              <h3 className={h3Class}>Modular Kitchen Design</h3>
              <p>
                Smart layouts, durable materials and quality hardware, designed
                around how you actually cook. See our{" "}
                <L href="/interior-designer-for-kitchen-moradabad">
                  interior designer for kitchen in Moradabad
                </L>{" "}
                service.
              </p>

              <h3 className={h3Class}>Wardrobe and Modular Storage</h3>
              <p>
                Sliding, hinged and walk-in wardrobes with proper internal
                planning for clothes, lockers and accessories. Explore{" "}
                <L href="/modular-interior-design-moradabad">
                  modular interior design in Moradabad
                </L>
                .
              </p>

              <h3 className={h3Class}>Living Room and TV Unit Design</h3>
              <p>
                Seating layouts, TV units, wall panels, lighting and decor that
                suit your space. Read about our{" "}
                <L href="/interior-designer-for-living-room-moradabad">
                  interior designer for living room in Moradabad
                </L>
                .
              </p>

              <h3 className={h3Class}>Bedroom Interior Design</h3>
              <p>
                Beds, headboards, side units, dressing areas and lighting
                designed for comfort and storage. See{" "}
                <L href="/interior-designer-for-bedroom-moradabad">
                  interior designer for bedroom in Moradabad
                </L>
                .
              </p>

              <h3 className={h3Class}>Pooja Room Design</h3>
              <p>Compact and full-size pooja units that fit your home.</p>

              <h3 className={h3Class}>False Ceiling and Lighting Design</h3>
              <p>
                Gypsum, POP and designer false ceilings with cove, profile and
                spot lighting plans.
              </p>

              <h3 className={h3Class}>Home Renovation</h3>
              <p>
                From layout changes to complete makeovers for old homes. See our{" "}
                <L href="/home-interior-renovation-moradabad">
                  home interior renovation in Moradabad
                </L>{" "}
                service.
              </p>

              <h3 className={h3Class}>Commercial Interiors</h3>
              <p>
                Interiors for{" "}
                <L href="/interior-designer-for-office-moradabad">offices</L>,{" "}
                <L href="/interior-designer-for-showroom-moradabad">
                  showrooms
                </L>
                ,{" "}
                <L href="/interior-designer-for-restaurant-in-moradabad">
                  restaurants
                </L>
                ,{" "}
                <L href="/interior-designer-for-hotel-moradabad">hotels</L> and{" "}
                <L href="/interior-designer-for-hospital-moradabad">
                  hospitals
                </L>{" "}
                in Moradabad.
              </p>
            </section>

            <section>
              <h2 className={h2Class}>Our Design and Execution Process</h2>
              <ol className="list-decimal list-inside space-y-1 ml-4">
                <li><strong>Free consultation:</strong> we discuss your needs, plot or flat details, timeline and budget.</li>
                <li><strong>Site visit and measurement:</strong> we study the space, direction and existing structure.</li>
                <li><strong>Concept and floor plan:</strong> you get a practical, room-wise layout.</li>
                <li><strong>3D elevation and interior design:</strong> you see the look before work starts.</li>
                <li><strong>Material list and estimate:</strong> every item, brand and finish is listed with cost.</li>
                <li><strong>Execution:</strong> our team handles civil work, carpentry, electrical, false ceiling and finishing.</li>
                <li><strong>Handover:</strong> we check quality together and hand over a finished space.</li>
              </ol>
            </section>

            <section>
              <h2 className={h2Class}>
                Architect and Interior Designer Cost in Moradabad
              </h2>
              <p className="mb-3">The cost depends on:</p>
              <ul className={ulClass}>
                <li>Plot or flat size and number of floors</li>
                <li>Design complexity and amount of custom work</li>
                <li>Quality of laminates, hardware, fittings and finishes</li>
                <li>Number of modular units such as kitchen, wardrobes and TV unit</li>
                <li>False ceiling and lighting requirements</li>
                <li>Whether you need design only or design with execution</li>
              </ul>
              <p className="mt-3">
                At MTBOSS, the budget and material list are fixed before work
                begins, so the final bill matches the quote. We offer{" "}
                <L href="/affordable-architect-in-moradabad">
                  affordable architect
                </L>{" "}
                and interior design packages without cutting corners on
                quality. For details, read about{" "}
                <L href="/architect-fees-in-moradabad">
                  architect fees in Moradabad
                </L>{" "}
                and{" "}
                <L href="/interior-design-cost-in-moradabad">
                  interior design cost in Moradabad
                </L>
                , or share your requirements for a free estimate.
              </p>
            </section>

            <section>
              <h2 className={h2Class}>Projects We Design in Moradabad</h2>
              <ul className={ulClass}>
                <li>Independent houses, villas and bungalows</li>
                <li>Flats and apartments</li>
                <li>Duplex and multi-storey homes</li>
                <li>Shops and showrooms</li>
                <li>Offices and clinics</li>
                <li>Hospitals and nursing homes</li>
                <li>Schools, colleges and hostels</li>
                <li>Hotels and restaurants</li>
                <li>Factories and industrial buildings</li>
                <li>Petrol pumps and commercial buildings</li>
              </ul>
            </section>

            <section>
              <h2 className={h2Class}>
                Why Choose MTBOSS as Your Architect and Interior Designer
              </h2>
              <ul className={ulClass}>
                <li>One team for architecture, interiors and execution</li>
                <li>Fixed budget and clear material list before work starts</li>
                <li>Designs made for your plot, family and lifestyle</li>
                <li>Transparent pricing with no hidden costs</li>
                <li>Local team based in Moradabad, available for site visits</li>
                <li>Support beyond design, including renovation and modular work</li>
              </ul>
            </section>

            <section>
              <h2 className={h2Class}>Areas We Serve</h2>
              <p>
                We design and build across Moradabad, including Kanth Road,
                Harthala, Civil Lines, Delhi Road, Rampur Road, Lines Par,
                Ramganga Vihar and Majhola, and nearby towns such as Bilari.
              </p>
            </section>

            <section>
              <h2 className={h2Class}>Frequently Asked Questions</h2>

              <h3 className={h3Class}>
                Who is the best architect and interior designer in Moradabad?
              </h3>
              <p>
                The best choice is a team that plans the structure and interiors
                together, shares clear pricing and shows a material list before
                work starts. MTBOSS follows this approach for every home and
                commercial project.
              </p>

              <h3 className={h3Class}>
                Do you provide both architecture and interior design services?
              </h3>
              <p>
                Yes. MTBOSS handles floor plans, 3D elevation, interior design
                and site execution as one project, so there are no gaps between
                the architect, designer and contractor.
              </p>

              <h3 className={h3Class}>
                How much does an architect and interior designer cost in
                Moradabad?
              </h3>
              <p>
                It depends on the size of the space, design complexity,
                materials and scope of work. MTBOSS gives a free estimate with a
                full material list, and the budget is fixed before work begins.
              </p>

              <h3 className={h3Class}>
                Can I hire you only for design and not construction?
              </h3>
              <p>
                Yes. You can take only the floor plan, 3D elevation or interior
                design, or choose complete design with execution.
              </p>

              <h3 className={h3Class}>
                Do you design modular kitchens, wardrobes and false ceilings?
              </h3>
              <p>
                Yes. We design and install modular kitchens, wardrobes, TV
                units, pooja rooms and false ceilings with lighting plans.
              </p>

              <h3 className={h3Class}>Do you work on commercial projects?</h3>
              <p>
                Yes. We design shops, showrooms, offices, clinics, hospitals,
                schools, colleges, hotels, restaurants, factories and petrol
                pumps.
              </p>

              <h3 className={h3Class}>How do I book a free consultation?</h3>
              <p>
                Call or WhatsApp{" "}
                <a href="tel:+919458410866" className={linkClass}>
                  +91 94584 10866
                </a>
                , email{" "}
                <a href="mailto:inquiry@mtboss.in" className={linkClass}>
                  inquiry@mtboss.in
                </a>{" "}
                or visit our office on Kanth Road, Harthala, Moradabad.
              </p>
            </section>

            <section>
              <h2 className={h2Class}>Get Your Free Design Consultation</h2>
              <p className="mb-3">
                Tell us about your plot, flat or shop and we will share a layout
                idea and estimate.
              </p>
              <p>
                <strong>MTBOSS Construction Private Limited</strong>
                <br />
                Harthala, Kanth Road, behind KR Collection, near Domino&apos;s,
                Moradabad, Uttar Pradesh
                <br />
                Phone / WhatsApp:{" "}
                <a href="tel:+919458410866" className={linkClass}>
                  +91 94584 10866
                </a>
                <br />
                Email:{" "}
                <a href="mailto:inquiry@mtboss.in" className={linkClass}>
                  inquiry@mtboss.in
                </a>
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href="tel:+919458410866" className={btnPrimary}>
                  Call Now
                </a>
                <a
                  href="https://wa.me/919458410866"
                  className={btnOutline}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
                <a href="tel:+919458410866" className={btnOutline}>
                  Request a Callback
                </a>
              </div>
            </section>

            <hr className="border-gray-200" />

            <section>
              <h2 className={h2Class}>
                Explore Our Architect Services in Moradabad
              </h2>
              <LinkGroups groups={architectGroups} />
            </section>

            <section>
              <h2 className={h2Class}>
                Explore Our Interior Design Services in Moradabad
              </h2>
              <LinkGroups groups={interiorGroups} />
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