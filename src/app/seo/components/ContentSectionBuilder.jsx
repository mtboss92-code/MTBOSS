'use client';

import { useRef, useState } from 'react';
import {
  AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Braces, ChevronDown, ChevronUp,
  Code2, Image as ImageIcon, Italic, Link2, List, ListOrdered, Plus, Quote, Redo2,
  RemoveFormatting, Strikethrough, Table2, Trash2, Underline, Undo2,
} from 'lucide-react';

export const DEFAULT_SECTION_LAYOUTS = [
  { value: 'text', label: 'Standard Text (Paragraphs)' },
  { value: 'image-left', label: 'Image on Left' },
  { value: 'highlight', label: 'Highlighted Section' },
  { value: 'image-right', label: 'Image on Right' },
  { value: 'full-width', label: 'Full Width' },
  { value: 'cards', label: 'Cards' },
  { value: 'list', label: 'List' },
  { value: 'cta', label: 'Call to Action' },
];

const HEADING_LEVELS = [1, 2, 3, 4, 5, 6];

function sectionSlug(value) {
  return String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 160);
}

function RichButton({ title, onClick, active = false, children }) {
  return <button type="button" className={active ? 'on' : ''} title={title} aria-label={title} onMouseDown={(event) => event.preventDefault()} onClick={onClick}>{children}</button>;
}

export function ContentRichTextEditor({ html = '', onChange, label = 'Rich text editor' }) {
  const editorRef = useRef(null);
  const selectionRef = useRef(null);
  const [htmlMode, setHtmlMode] = useState(false);
  const [source, setSource] = useState(html || '');
  const [tableOpen, setTableOpen] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableColumns, setTableColumns] = useState(3);
  const [tableHeader, setTableHeader] = useState(true);

  const rememberSelection = () => {
    const selection = window.getSelection();
    if (!selection?.rangeCount || !editorRef.current?.contains(selection.anchorNode)) return;
    selectionRef.current = selection.getRangeAt(0).cloneRange();
  };

  const restoreSelection = () => {
    const selection = window.getSelection();
    const range = selectionRef.current;
    if (!selection || !range || !editorRef.current?.contains(range.commonAncestorContainer)) return;
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const command = (name, value = null) => {
    restoreSelection();
    editorRef.current?.focus();
    document.execCommand(name, false, value);
    rememberSelection();
    if (editorRef.current) {
      const nextHtml = editorRef.current.innerHTML;
      setSource(nextHtml);
      onChange(nextHtml);
    }
  };

  const promptCommand = (name, promptText) => {
    const value = window.prompt(promptText);
    if (value) command(name, value);
  };

  const insertTable = () => {
    const rows = Math.min(20, Math.max(1, Number(tableRows) || 3));
    const columns = Math.min(10, Math.max(1, Number(tableColumns) || 3));
    const cells = (tag, row) => Array.from({ length: columns }, (_, index) => `<${tag}>${tag === 'th' ? `Header ${index + 1}` : `Cell (${row}, ${index + 1})`}</${tag}>`).join('');
    const bodyRows = Array.from({ length: rows }, (_, index) => `<tr>${cells(tableHeader && index === 0 ? 'th' : 'td', index + 1)}</tr>`).join('');
    command('insertHTML', `<table><tbody>${bodyRows}</tbody></table><p><br></p>`);
    setTableOpen(false);
  };

  const toggleHtml = () => {
    if (htmlMode) {
      onChange(source);
      setHtmlMode(false);
      return;
    }
    const current = editorRef.current?.innerHTML || html || '';
    setSource(current);
    onChange(current);
    setHtmlMode(true);
  };

  return <div className="content-builder-rich cms-rich-wrap">
    <div className="content-builder-toolbar cms-rich-toolbar" role="toolbar" aria-label="Content formatting toolbar">
      <RichButton title="Bold" onClick={() => command('bold')}><Bold /></RichButton>
      <RichButton title="Italic" onClick={() => command('italic')}><Italic /></RichButton>
      <RichButton title="Underline" onClick={() => command('underline')}><Underline /></RichButton>
      <RichButton title="Strikethrough" onClick={() => command('strikeThrough')}><Strikethrough /></RichButton>
      <span className="content-builder-divider" aria-hidden="true" />
      <select className="content-builder-format" aria-label="Text style" defaultValue="" onChange={(event) => { if (event.target.value) command('formatBlock', event.target.value); event.target.value = ''; }}>
        <option value="" disabled>H Heading</option><option value="p">Paragraph</option>
        {HEADING_LEVELS.map((level) => <option key={level} value={`h${level}`}>H{level} Heading</option>)}
      </select>
      <span className="content-builder-divider" aria-hidden="true" />
      <RichButton title="Bulleted list" onClick={() => command('insertUnorderedList')}><List /></RichButton>
      <RichButton title="Numbered list" onClick={() => command('insertOrderedList')}><ListOrdered /></RichButton>
      <RichButton title="Blockquote" onClick={() => command('formatBlock', 'blockquote')}><Quote /></RichButton>
      <RichButton title="Code block" onClick={() => command('formatBlock', 'pre')}><Code2 /></RichButton>
      <RichButton title="Insert table" onClick={() => { rememberSelection(); setTableOpen(true); }}><Table2 /></RichButton>
      <span className="content-builder-divider" aria-hidden="true" />
      <div className="content-builder-align" aria-label="Text alignment">
        <RichButton title="Align left" onClick={() => command('justifyLeft')}><AlignLeft /></RichButton>
        <RichButton title="Align center" onClick={() => command('justifyCenter')}><AlignCenter /></RichButton>
        <RichButton title="Align right" onClick={() => command('justifyRight')}><AlignRight /></RichButton>
        <RichButton title="Justify" onClick={() => command('justifyFull')}><AlignJustify /></RichButton>
      </div>
      <span className="content-builder-divider" aria-hidden="true" />
      <RichButton title="Insert link" onClick={() => promptCommand('createLink', 'Enter link URL')}><Link2 /></RichButton>
      <RichButton title="Insert image" onClick={() => promptCommand('insertImage', 'Enter image URL')}><ImageIcon /></RichButton>
      <RichButton title="Clear formatting" onClick={() => command('removeFormat')}><RemoveFormatting /></RichButton>
      <span className="content-builder-spacer" />
      <RichButton title="Undo" onClick={() => command('undo')}><Undo2 /></RichButton>
      <RichButton title="Redo" onClick={() => command('redo')}><Redo2 /></RichButton>
      <RichButton title="HTML view" active={htmlMode} onClick={toggleHtml}><Braces /><span>HTML</span></RichButton>
    </div>
    {htmlMode
      ? <textarea className="content-builder-source" aria-label={`${label} HTML source`} value={source} onChange={(event) => setSource(event.target.value)} onBlur={() => onChange(source)} />
      : <div ref={editorRef} className="content-builder-editor cms-rich-editor" role="textbox" aria-label={label} aria-multiline="true" contentEditable suppressContentEditableWarning dangerouslySetInnerHTML={{ __html: html || '<p><br></p>' }} onKeyUp={rememberSelection} onMouseUp={rememberSelection} onInput={(event) => setSource(event.currentTarget.innerHTML)} onBlur={(event) => { rememberSelection(); onChange(event.currentTarget.innerHTML); }} />}
    {tableOpen && <div className="content-builder-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setTableOpen(false); }}>
      <div className="content-builder-table-modal" role="dialog" aria-modal="true" aria-labelledby="content-table-title">
        <button type="button" className="content-builder-modal-close" aria-label="Close table dialog" onClick={() => setTableOpen(false)}>×</button>
        <h3 id="content-table-title">Insert Dynamic Table</h3>
        <p>Specify rows, columns, and preview the table.</p>
        <div className="content-builder-table-fields"><label>Columns<input type="number" min="1" max="10" value={tableColumns} onChange={(event) => setTableColumns(event.target.value)} /></label><label>Rows<input type="number" min="1" max="20" value={tableRows} onChange={(event) => setTableRows(event.target.value)} /></label></div>
        <label className="content-builder-table-header"><input type="checkbox" checked={tableHeader} onChange={(event) => setTableHeader(event.target.checked)} /> Include header row</label>
        <div className="content-builder-table-preview"><table><tbody>{Array.from({ length: Math.min(4, Number(tableRows) || 3) }, (_, row) => <tr key={row}>{Array.from({ length: Math.min(6, Number(tableColumns) || 3) }, (_, column) => row === 0 && tableHeader ? <th key={column}>Header {column + 1}</th> : <td key={column}>Cell ({row + 1}, {column + 1})</td>)}</tr>)}</tbody></table></div>
        <div className="content-builder-modal-actions"><button type="button" onClick={() => setTableOpen(false)}>Cancel</button><button type="button" className="primary" onClick={insertTable}>Create Table</button></div>
      </div>
    </div>}
  </div>;
}

function defaultCreateSection() {
  return { id: `section-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, heading: 'New Section Heading', headingLevel: 1, layout: 'text', html: '' };
}

export default function ContentSectionBuilder({
  sections = [], onChange, createSection = defaultCreateSection,
  getHtml = (section) => section.html || '',
  withHtml = (section, html) => ({ ...section, html }),
  layoutOptions = DEFAULT_SECTION_LAYOUTS,
  defaultLayout = 'text',
}) {
  const update = (index, updater) => onChange(sections.map((section, sectionIndex) => sectionIndex === index ? updater(section) : section));
  const add = () => onChange([...sections, createSection()]);
  const move = (index, offset) => {
    const target = index + offset;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return <div className="content-section-builder">
    <div className="cms-section-heading action content-builder-heading"><div><h2>Content Sections</h2><p>Each section automatically creates an anchor item in the Table of Contents.</p></div><button type="button" className="seo-btn" onClick={add}><Plus aria-hidden="true" />Add Content Section</button></div>
    <div className="content-builder-list">
      {sections.map((section, index) => {
        const headingLevel = Math.min(6, Math.max(1, Number(String(section.headingLevel || 1).replace(/\D/g, '')) || 1));
        const layout = section.layout === 'standard' ? defaultLayout : section.layout || defaultLayout;
        const headingMissing = !String(section.heading || '').trim();
        return <section className="content-builder-card" key={section.id || `section-${index}`}>
          <header className="content-builder-card-head">
            <span className="content-builder-number">#{index + 1}</span>
            <strong>{section.heading || 'New Section Heading'}</strong>
            <span className="content-builder-type">TEXT</span>
            <div className="content-builder-actions">
              <button type="button" title="Move section up" aria-label={`Move section ${index + 1} up`} disabled={index === 0} onClick={() => move(index, -1)}><ChevronUp aria-hidden="true" /></button>
              <button type="button" title="Move section down" aria-label={`Move section ${index + 1} down`} disabled={index === sections.length - 1} onClick={() => move(index, 1)}><ChevronDown aria-hidden="true" /></button>
              <button type="button" className="danger" title="Delete section" aria-label={`Delete section ${index + 1}`} onClick={() => onChange(sections.filter((_, sectionIndex) => sectionIndex !== index))}><Trash2 aria-hidden="true" /></button>
            </div>
          </header>
          <div className="content-builder-config">
            <label className="content-builder-heading-field">Section Heading (H{headingLevel}) *
              <div className="content-builder-heading-control">
                <input className={`seo-input ${headingMissing ? 'invalid' : ''}`} required aria-invalid={headingMissing} value={section.heading || ''} onChange={(event) => update(index, (current) => {
                  const heading = event.target.value;
                  const anchor = sectionSlug(heading);
                  return { ...current, heading, ...(Object.hasOwn(current, 'anchor') ? { anchor } : {}), ...(Object.hasOwn(current, 'anchorId') ? { anchorId: anchor } : {}) };
                })} />
                <span>Tag:</span>
                <select className="seo-select" aria-label={`Section ${index + 1} heading tag`} value={headingLevel} onChange={(event) => update(index, (current) => ({ ...current, headingLevel: Number(event.target.value) }))}>{HEADING_LEVELS.map((level) => <option key={level} value={level}>H{level}</option>)}</select>
              </div>
              {headingMissing && <small className="cms-field-error">Section heading is required.</small>}
            </label>
            <label className="content-builder-layout-field">Section Display Layout Type
              <select className="seo-select" value={layout} onChange={(event) => update(index, (current) => ({ ...current, layout: event.target.value }))}>{layoutOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
            </label>
          </div>
          <label className="content-builder-body">Body Text / Explanation <span>(Blank lines represent paragraph breaks)</span>
            <ContentRichTextEditor label={`Section ${index + 1} body`} html={getHtml(section)} onChange={(html) => update(index, (current) => withHtml(current, html))} />
          </label>
        </section>;
      })}
    </div>
    <button type="button" className="content-builder-add" onClick={add}><Plus aria-hidden="true" />Add Another Content Section</button>
  </div>;
}
