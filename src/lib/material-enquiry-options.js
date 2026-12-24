export const MATERIAL_OPTIONS = ['Cement', 'TMT Steel / Saria', 'Bricks', 'Sand', 'Stone Aggregate / Bajri', 'Stone Dust', 'Concrete', 'Paint', 'Wall Putty', 'Construction Glass', 'Tiles', 'Plywood', 'AAC Blocks', 'Plumbing Materials', 'Electrical Materials', 'Waterproofing Materials', 'Multiple Materials', 'Other Building Materials'];
export const MATERIAL_UNITS = ['Kg', 'Ton', 'Bag', 'Piece', 'Litre', 'Sq. Ft.', 'Cubic Feet', 'Cubic Metre', 'Truck Load', 'Not Sure'];
export const MATERIAL_CUSTOMERS = ['Individual / Homeowner', 'Builder', 'Contractor', 'Developer', 'Architect', 'Dealer / Retailer', 'Other'];

export function inferEnquiryMaterial(context = '') {
  const text = String(context).toLowerCase().replace(/[-_/]/g, ' ');
  const matches = MATERIAL_OPTIONS.filter((material) => {
    const aliases = {
      'TMT Steel / Saria': ['tmt', 'steel', 'saria', 'sariya'],
      'Stone Aggregate / Bajri': ['stone aggregate', 'aggregate', 'bajri'],
      'Construction Glass': ['construction glass', 'glass'],
      'Plumbing Materials': ['plumbing'],
      'Electrical Materials': ['electrical'],
      'Waterproofing Materials': ['waterproofing'],
    };
    return (aliases[material] || [material.toLowerCase()]).some((word) => new RegExp(`\\b${word}\\b`, 'i').test(text));
  });
  return matches.length === 1 ? matches[0] : '';
}
