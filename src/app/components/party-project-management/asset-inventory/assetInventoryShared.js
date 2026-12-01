import { today } from '../shared';

export const ASSET_CLASS_OPTIONS = [
  { value: 'tool', label: 'Tools' },
  { value: 'machinery', label: 'Machinery' },
  { value: 'shuttering', label: 'Shuttering materials' },
];

export const ACQUISITION_OPTIONS = [
  { value: 'company_owned', label: 'Company-owned' },
  { value: 'site_purchase', label: 'Purchased for site' },
  { value: 'rented', label: 'Rented' },
];

export const LOSS_TYPE_OPTIONS = [
  { value: 'broken', label: 'Broken' },
  { value: 'damaged', label: 'Damaged' },
  { value: 'stolen', label: 'Stolen' },
  { value: 'missing', label: 'Missing' },
];

export const assetLotBlank = {
  material_id: '',
  material_name: '',
  unit: 'pcs',
  asset_class: 'shuttering',
  acquisition_type: 'company_owned',
  purchase_project_id: '',
  quantity: '',
  rate: '',
  amount: '',
  supplier_name: '',
  supplier_id: '',
  challan_no: '',
  asset_code: '',
  note: '',
  acquired_date: today(),
  initial_location_type: 'warehouse',
  initial_project_id: '',
  bill_url: '',
  bill_filename: '',
};

export const assetIssueBlank = {
  lot_id: '',
  material_name: '',
  unit: 'pcs',
  available_qty: 0,
  from_location_type: 'warehouse',
  from_project_id: '',
  to_location_type: 'project',
  to_project_id: '',
  quantity: '',
  issued_by: '',
  loaded_by: '',
  dispatch_date: today(),
  note: '',
};

export const assetReturnBlank = {
  lot_id: '',
  material_name: '',
  unit: 'pcs',
  available_qty: 0,
  // this_site = return current site stock; other_site = stock coming back from transferred site
  return_mode: 'this_site',
  from_project_id: '',
  from_project_name: '',
  // warehouse | this_site (back to current project / "hmare pass")
  return_to: 'warehouse',
  other_site_options: [],
  returned_good: '',
  damaged_qty: '',
  missing_qty: '',
  issued_by: '',
  received_by: '',
  dispatch_date: today(),
  note: '',
};

export const assetConfirmBlank = {
  movement_id: '',
  material_name: '',
  quantity_dispatched: 0,
  quantity_received: '',
  received_by: '',
  received_date: today(),
  note: '',
  receipt_photo_url: '',
  receipt_photo_filename: '',
};

export const assetLossBlank = {
  lot_id: '',
  material_name: '',
  unit: 'pcs',
  available_qty: 0,
  location_type: 'project',
  project_id: '',
  loss_type: 'damaged',
  quantity: '',
  loss_date: today(),
  reported_by: '',
  note: '',
};

export function labelAssetClass(value) {
  return ASSET_CLASS_OPTIONS.find((o) => o.value === value)?.label || value || '—';
}

export function labelAcquisition(value) {
  return ACQUISITION_OPTIONS.find((o) => o.value === value)?.label || value || '—';
}

export function labelLossType(value) {
  return LOSS_TYPE_OPTIONS.find((o) => o.value === value)?.label || value || '—';
}

export function locationLabel(type, projectName) {
  if (type === 'warehouse') return 'Company warehouse';
  return projectName || 'Site';
}
