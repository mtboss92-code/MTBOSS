'use client';

import { useId, useState } from 'react';
import { MATERIAL_OPTIONS, MATERIAL_UNITS, MATERIAL_CUSTOMERS, inferEnquiryMaterial } from '@/lib/material-enquiry-options';
import styles from './MaterialsEnquiry.module.css';

export default function MaterialsEnquiry({ landingPage = 'general', materialContext = '' }) {
  const id = useId();
  const initialData = () => ({ name: '', phone: '', email: '', material: inferEnquiryMaterial(materialContext), quantity: '', unit: '', deliveryLocation: '', customerType: '', message: '' });
  const [data, setData] = useState(initialData);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const change = (event) => { setData((prev) => ({ ...prev, [event.target.name]: event.target.value })); setError(''); setSuccess(false); };

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError(''); setSuccess(false);
    if (!data.name.trim() || !data.phone.trim() || !data.material || !data.deliveryLocation.trim()) {
      setError('Please enter your name, mobile number, material and delivery location.'); return;
    }
    if (!/^(?:91)?[6-9]\d{9}$/.test(data.phone.replace(/\D/g, ''))) {
      setError('Please enter a valid 10-digit Indian mobile number (with optional +91).'); return;
    }
    setBusy(true);
    try {
      const response = await fetch('/api/consultation-lead', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          phone: data.phone,
          email: data.email,
          city: data.deliveryLocation,
          service: `Building Materials: ${data.material}`,
          preferredSlot: 'SEO landing page material quote',
          plotArea: data.quantity ? `${data.quantity} ${data.unit || ''}`.trim() : '-',
          message: data.message,
          landingPage,
          customerType: data.customerType,
        }),
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error(result.error || 'Submission failed');
      setSuccess(true); setData(initialData()); setSearch(''); setOpen(false);
    } catch {
      setError('Unable to submit your enquiry. Please try again.');
    } finally { setBusy(false); }
  }

  const field = (name, label, placeholder, type = 'text', required = false) => <label htmlFor={`${id}-${name}`}>{label}{required ? ' *' : ''}<input id={`${id}-${name}`} name={name} type={type} placeholder={placeholder} value={data[name]} onChange={change} required={required} {...(type === 'number' ? { min: '0.01', step: 'any' } : {})} /></label>;
  const select = (name, label, placeholder, options) => <label htmlFor={`${id}-${name}`}>{label}<select id={`${id}-${name}`} name={name} value={data[name]} onChange={change}><option value="">{placeholder}</option>{options.map((option) => <option key={option}>{option}</option>)}</select></label>;

  return <div className={styles.materialForm}>
    <h3>Get a Building Material Quote</h3>
    <p>Share your requirements for a customised quote.</p>
    <form onSubmit={submit} data-privacy-consent="off">
      <div className={styles.row}>
        {field('name', 'Full Name', 'Your full name', 'text', true)}
        {field('phone', 'Mobile Number', '+91', 'tel', true)}
      </div>
      <div className={styles.row}>
        {field('email', 'Email (Optional)', 'Enter email', 'email')}
        {select('customerType', 'Customer Type', 'Select type', MATERIAL_CUSTOMERS)}
      </div>
      <div className={styles.materialPicker} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }} onKeyDown={(event) => { if (event.key === 'Escape') { setOpen(false); event.currentTarget.querySelector('button')?.focus(); } }}>
        <label id={`${id}-material-label`}>Material Required *</label>
        <button type="button" aria-labelledby={`${id}-material-label ${id}-material-value`} aria-expanded={open} aria-controls={`${id}-materials`} onClick={() => { setOpen(!open); setSearch(''); }}><span id={`${id}-material-value`}>{data.material || 'Select building material'}</span><span aria-hidden="true">⌄</span></button>
        {open && <div className={styles.options} id={`${id}-materials`}>
          <input type="search" aria-label="Search building materials" placeholder="Search materials" value={search} onChange={(event) => setSearch(event.target.value)} />
          <div className={styles.optionList}>
            {MATERIAL_OPTIONS.filter((option) => option.toLowerCase().includes(search.toLowerCase())).map((option) => <button type="button" key={option} aria-pressed={data.material === option} onClick={() => { setData((prev) => ({ ...prev, material: option })); setOpen(false); setError(''); setSuccess(false); }}>{data.material === option ? '✓ ' : ''}{option}</button>)}
            {!MATERIAL_OPTIONS.some((option) => option.toLowerCase().includes(search.toLowerCase())) && <p>No matching materials</p>}
          </div>
        </div>}
      </div>
      <div className={styles.row}>
        {field('quantity', 'Required Quantity', 'Enter quantity', 'number')}
        {select('unit', 'Unit', 'Select unit', MATERIAL_UNITS)}
      </div>
      {field('deliveryLocation', 'Delivery Location', 'Enter city or PIN code', 'text', true)}
      <label htmlFor={`${id}-message`}>Additional Requirements (Optional)<textarea id={`${id}-message`} name="message" rows={2} placeholder="Preferred brand, grade, size or other requirements" value={data.message} onChange={change} /></label>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      {success && <p role="status" className={styles.success}>Thank you! Your material enquiry has been submitted successfully.</p>}
      <button type="submit" disabled={busy} className={styles.submit}>{busy ? 'Submitting...' : 'Request Material Quotation'}</button>
    </form>
  </div>;
}
