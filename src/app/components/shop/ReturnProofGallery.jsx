'use client';
import { useState } from 'react';
import { OrderPopup } from './OrderPopup';
import '@/app/material-orders/material-orders.css';

export function proofImageSource(value) {
  if (typeof value !== 'string') return '';
  const path = value.trim().replaceAll('\\', '/');
  const local = path.match(/^(?:https?:\/\/[^/]+)?\/(?:public\/)?uploads\/returns\/(return-[a-zA-Z0-9-]+\.(?:jpg|jpeg|png|webp))$/i);
  if (local) return `/api/returns/image/${encodeURIComponent(local[1])}`;
  return /^(?:https?:\/\/|\/(?!\/))/i.test(path) ? path : '';
}
function ProofImage({ src, index, large = false }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span role="status" className="mo-proof-missing">Image unavailable{large && <span> The original upload could not be found. Please upload the proof again.</span>}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={`Return proof ${index + 1}`} onError={() => setFailed(true)} className={large ? 'mo-proof-large' : 'mo-proof-thumb'} />;
}
export default function ReturnProofGallery({ images = [] }) {
  const [selected, setSelected] = useState(null);
  const sources = images.map(proofImageSource).filter(Boolean);
  return <>
    <div className="mo-proof-gallery">{sources.map((src, index) => <button type="button" key={`${src}-${index}`} className="mo-proof-button" aria-label={`View return proof ${index + 1}`} aria-haspopup="dialog" onClick={() => setSelected(index)}><ProofImage key={src} src={src} index={index} /></button>)}</div>
    {selected !== null && sources[selected] && <OrderPopup title={`Return proof ${selected + 1} of ${sources.length}`} onClose={() => setSelected(null)}>
      <div className="mo-proof-view"><ProofImage key={sources[selected]} src={sources[selected]} index={selected} large />
        {sources.length > 1 && <div className="mo-proof-controls"><button type="button" className="mo-action" disabled={selected === 0} onClick={() => setSelected(selected - 1)}>Previous</button><button type="button" className="mo-action" disabled={selected === sources.length - 1} onClick={() => setSelected(selected + 1)}>Next</button></div>}
      </div>
    </OrderPopup>}
  </>;
}
