const PLACEHOLDER = /^\s*\[(?:enter|add|value|optional|required)[^\]]*\]\s*$/i;

export const DEFAULT_CONTACT_DETAILS = Object.freeze({
    heading: '', introduction: '', phone: '+91 94584 10866', whatsappUrl: 'https://wa.me/919458410866',
    email: 'mtboss2016@gmail.com', websiteUrl: 'https://www.mtboss.in/', primaryLinkTitle: '', primaryLinkUrl: '',
    secondaryLinkTitle: '', secondaryLinkUrl: '', calculatorUrl: 'https://www.mtboss.in/calculator',
    galleryUrl: 'https://www.mtboss.in/FeaturedProjects/ProjectGallery',
    officeAddress: "Harthala, Kanth Road, Behind KR Collection, near Domino's, Moradabad, Uttar Pradesh, India",
    freeQuoteText: '', closingParagraph: '',
});

const clean = (value) => String(value ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
const usable = (value) => { const v = clean(value); return v && !PLACEHOLDER.test(v) ? v : ''; };

function detectCity(text) {
    const cities = ['Moradabad', 'Meerut', 'Bareilly', 'Rampur', 'Delhi', 'Noida', 'Ghaziabad', 'Lucknow', 'Agra'];
    const match = cities.find((city) => new RegExp(`\\b${city}\\b`, 'i').test(text));
    return match || '';
}

function detectService(text) {
    const value = text.toLowerCase();
    if (/waterproof/.test(value)) return { label: 'Waterproofing Contractor', kind: 'waterproofing' };
    if (/pest|termite|cockroach|rodent/.test(value)) return { label: 'Pest Control Service', kind: 'pest' };
    if (/interior|modular kitchen|home decor/.test(value)) return { label: 'Interior Designer', kind: 'interior' };
    if (/architect/.test(value)) return { label: 'Architect', kind: 'architect' };
    if (/builder|building contractor/.test(value)) return { label: 'Building Contractor', kind: 'builder' };
    if (/civil|construction/.test(value)) return { label: 'Civil Contractor', kind: 'construction' };
    return { label: '', kind: 'general' };
}

export function deriveContactDetails({ primaryKeyword = '', title = '', h1 = '', slug = '', contactDetails = {} } = {}) {
    const context = [primaryKeyword, title, h1, slug].map(clean).filter(Boolean).join(' ');
    const service = detectService(context);
    const city = detectCity(context);
    const phrase = `${service.label || clean(h1 || title) || 'MTBOSS Services'}${city ? ` in ${city}` : ''}`;
    const templates = {
        waterproofing: `Facing roof leakage, wall dampness or basement seepage${city ? ` in ${city}` : ''}? Contact MTBOSS for a waterproofing inspection and a suitable treatment recommendation.`,
        pest: `Need professional treatment for termites, cockroaches, rodents or other pests${city ? ` in ${city}` : ''}? Contact MTBOSS to request an inspection and service quote.`,
        interior: `Planning the interior design of your home, office, shop or modular kitchen${city ? ` in ${city}` : ''}? Contact MTBOSS to discuss the design, budget and project requirements.`,
        construction: `Planning a new building, extension, renovation or structural repair${city ? ` in ${city}` : ''}? Contact MTBOSS to discuss your requirements and request a detailed construction quote.`,
        architect: `Looking for an architect${city ? ` in ${city}` : ''}? Contact MTBOSS to discuss your plans, site requirements and design brief.`,
        builder: `Planning a building project${city ? ` in ${city}` : ''}? Contact MTBOSS to discuss your scope, materials and construction requirements.`,
        general: `Tell MTBOSS what you need and our team will help you discuss the right service and next steps${city ? ` in ${city}` : ''}.`,
    };
    const closing = {
        waterproofing: `If you are looking for a waterproofing contractor${city ? ` in ${city}` : ''}, contact MTBOSS to arrange an inspection and discuss the most suitable treatment for the affected area.`,
        pest: `If you need a pest control service${city ? ` in ${city}` : ''}, contact MTBOSS to discuss the affected area and arrange an appropriate inspection.`,
        interior: `If you need an interior designer${city ? ` in ${city}` : ''} for a home, office, shop or modular kitchen, contact MTBOSS to discuss your style, space and budget.`,
        construction: `If you are looking for a civil contractor${city ? ` in ${city}` : ''} who understands your requirements and documents the work clearly, contact MTBOSS to discuss your construction project.`,
        architect: `If you need an architect${city ? ` in ${city}` : ''}, contact MTBOSS to discuss your site, design goals and project requirements.`,
        builder: `If you are planning a building project${city ? ` in ${city}` : ''}, contact MTBOSS to discuss the scope and next steps.`,
        general: `Contact MTBOSS to discuss your requirements and choose a practical next step for your project.`,
    };
    const quote = {
        waterproofing: `Request a waterproofing inspection and quote${city ? ` in ${city}` : ''}.`,
        pest: `Request a pest inspection and service quote${city ? ` in ${city}` : ''}.`,
        interior: `Request an interior design consultation and project quote${city ? ` in ${city}` : ''}.`,
        construction: `Request a construction consultation and detailed quote${city ? ` in ${city}` : ''}.`,
        architect: `Request an architecture consultation${city ? ` in ${city}` : ''}.`,
        builder: `Request a building project consultation${city ? ` in ${city}` : ''}.`,
        general: 'Request a consultation and quote from MTBOSS.',
    };
    const existing = contactDetails && typeof contactDetails === 'object' ? contactDetails : {};
    return {
        ...DEFAULT_CONTACT_DETAILS,
        ...existing,
        heading: usable(existing.heading) || `Contact MTBOSS: ${phrase}`,
        introduction: usable(existing.introduction) || templates[service.kind],
        freeQuoteText: usable(existing.freeQuoteText) || quote[service.kind],
        closingParagraph: usable(existing.closingParagraph) || closing[service.kind],
        phone: usable(existing.phone) || DEFAULT_CONTACT_DETAILS.phone,
        whatsappUrl: usable(existing.whatsappUrl) || DEFAULT_CONTACT_DETAILS.whatsappUrl,
        email: usable(existing.email) || DEFAULT_CONTACT_DETAILS.email,
        websiteUrl: usable(existing.websiteUrl) || DEFAULT_CONTACT_DETAILS.websiteUrl,
        calculatorUrl: usable(existing.calculatorUrl) || DEFAULT_CONTACT_DETAILS.calculatorUrl,
        galleryUrl: usable(existing.galleryUrl) || DEFAULT_CONTACT_DETAILS.galleryUrl,
        officeAddress: usable(existing.officeAddress) || DEFAULT_CONTACT_DETAILS.officeAddress,
        serviceKind: service.kind,
        city,
    };
}

export function isContactPlaceholder(value) { return !usable(value); }
