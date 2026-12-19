'use client';

import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { Editor, Node } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import ImageExtension from '@tiptap/extension-image';
import { TableKit } from '@tiptap/extension-table';
import TextAlign from '@tiptap/extension-text-align';
import DOMPurify from 'dompurify';
import { MediaDialog } from './RichMediaDialog';
import {
  AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Braces, ChevronDown, ChevronUp,
  Code2, Image as ImageIcon, Italic, Link2, List, ListChecks, ListOrdered, Plus, Quote, Redo2,
  RemoveFormatting, Strikethrough, Table2, Trash2, Underline, Undo2,
} from 'lucide-react';

export const DEFAULT_SECTION_LAYOUTS = [
  { value: 'text', label: 'Standard Text (Paragraphs)', badge: 'TEXT', hint: 'Standard readable article paragraphs.' },
  { value: 'highlight', label: 'Highlighted Section', badge: 'HIGHLIGHT', hint: 'Highlighted callout panel to draw reader attention.' },
  { value: 'full-width', label: 'Full Width', badge: 'FULL WIDTH', hint: 'Wide layout spanning the full section container.' },
  { value: 'cards', label: 'Cards', badge: 'CARDS', hint: 'Renders list items as clean visual feature cards.' },
  { value: 'list', label: 'List', badge: 'LIST', hint: 'Structured bullet list with generous row spacing.' },
  { value: 'checklist', label: 'Checklist (Blue Tick)', badge: 'CHECKLIST', hint: 'Renders list items with blue checkmark ticks.' },
  { value: 'cta', label: 'Call to Action', badge: 'CTA', hint: 'Emphasized conversion block with an optional action button.' },
];

const HEADING_LEVELS = [1, 2, 3, 4, 5, 6];

const AlignedImage = ImageExtension.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      'data-align': {
        default: null,
        parseHTML: (element) => element.getAttribute('data-align') || null,
        renderHTML: (attributes) => (attributes['data-align'] ? { 'data-align': attributes['data-align'] } : {}),
      },
    };
  },
}).configure({ inline: true });

function hasCheckboxInSelection(editor) {
  if (!editor?.state?.selection) return false;
  let found = false;
  editor.state.selection.$from.parent.descendants((node) => {
    if (node.type.name === 'checkbox') {
      found = true;
      return false;
    }
    return true;
  });
  return found;
}

const CheckboxNode = Node.create({
  name: 'checkbox',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: false,
  addAttributes() {
    return {
      checked: {
        default: false,
        parseHTML: (element) => element.hasAttribute('checked'),
        renderHTML: (attributes) => (attributes.checked ? { checked: 'checked' } : {}),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'input[type="checkbox"]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['input', { type: 'checkbox', ...HTMLAttributes }];
  },
});

function sectionSlug(value) {
  return String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 160);
}

function RichButton({ title, onClick, active, disabled = false, children }) {
  return <button type="button" className={active ? 'on' : ''} disabled={disabled} aria-pressed={active} title={title} aria-label={title} onMouseDown={(event) => event.preventDefault()} onClick={onClick}>{children}</button>;
}

export function ContentRichTextEditor({ html = '', onChange, label = 'Rich text editor' }) {
  'use no memo';
  const editorRef = useRef(null);
  const [editor, setEditor] = useState(null);
  const instance = useRef(null);
  const latest = useRef({ html, onChange });
  const emitted = useRef(null);
  const [, refresh] = useReducer((n) => n + 1, 0);
  const [htmlMode, setHtmlMode] = useState(false);
  const [source, setSource] = useState('');
  const [media, setMedia] = useState('');
  const [tableOpen, setTableOpen] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableColumns, setTableColumns] = useState(3);
  const [tableHeader, setTableHeader] = useState(true);

  useLayoutEffect(() => { latest.current = { html, onChange }; }, [html, onChange]);
  useEffect(() => {
    const editor = new Editor({
      element: editorRef.current,
      extensions: [StarterKit.configure({ link: { openOnClick: false } }), TableKit, CheckboxNode,
        AlignedImage, TextAlign.configure({ types: ['heading', 'paragraph'] })],
      content: DOMPurify.sanitize(latest.current.html),
      editorProps: { attributes: { class: 'content-builder-editor cms-rich-editor', role: 'textbox',
        'aria-label': label, 'aria-multiline': 'true' },
        handleClickOn: (view, _pos, node, nodePos, event) => {
          if (node.type.name === 'checkbox') {
            event.preventDefault();
            view.dispatch(view.state.tr.setNodeMarkup(nodePos, undefined, { ...node.attrs, checked: !node.attrs.checked }));
            return true;
          }
          return false;
        },
        transformPastedHTML: (value) => DOMPurify.sanitize(value) },
      onTransaction: refresh,
      onCreate: ({ editor: created }) => setEditor(created),
      onUpdate: ({ editor: current }) => {
        emitted.current = current.getHTML();
        latest.current.onChange(emitted.current);
      },
    });
    instance.current = editor;
    refresh();
    return () => { instance.current = null; editor.destroy(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const editor = instance.current;
    if (editor && html !== emitted.current && editor.getHTML() !== html) {
      editor.commands.setContent(DOMPurify.sanitize(html), { emitUpdate: false });
    }
  }, [html]);
  useEffect(() => { instance.current?.view.dom.setAttribute('aria-label', label); }, [label]);
  const run = (action, ...args) => {
    if (!editor) return;
    if (action === 'setTextAlign' && editor.isActive('image')) {
      const dir = args[0];
      return editor.chain().focus().updateAttributes('image', { 'data-align': dir === 'justify' ? 'none' : dir }).run();
    }
    const chain = editor.chain().focus();
    const selection = editor.state.selection;
    const expandBlock = selection.empty && selection.$from.parent.isTextblock &&
      ['toggleBold', 'toggleItalic', 'toggleUnderline', 'toggleStrike', 'unsetAllMarks'].includes(action);
    if (expandBlock) {
      chain.setTextSelection({ from: selection.$from.start(), to: selection.$from.end() });
    }
    chain[action](...args);
    if (expandBlock && selection.$from.parent.content.size > 0) {
      chain.setTextSelection(selection.from);
    }
    return chain.run();
  };
  const active = (name) => editor?.isActive(name) || false;
  const insertCheckbox = () => {
    if (!editor) return;
    const chain = editor.chain().focus();
    if (!editor.isActive('bulletList') && !editor.isActive('orderedList')) {
      chain.toggleBulletList();
    }
    chain.insertContent([{ type: 'checkbox', attrs: { checked: true } }, { type: 'text', text: ' ' }]).run();
  };
  const insertTable = () => {
    run('insertTable', { rows: Math.min(20, Math.max(1, Math.trunc(tableRows) || 3)),
      cols: Math.min(10, Math.max(1, Math.trunc(tableColumns) || 3)), withHeaderRow: tableHeader });
    setTableOpen(false);
  };
  const toggleHtml = () => {
    if (htmlMode) {
      editor.commands.focus();
    } else {
      setSource(editor.getHTML());
    }
    setHtmlMode(!htmlMode);
  };

  return <div className="content-builder-rich cms-rich-wrap">
    <fieldset disabled={!editor} className="content-builder-toolbar cms-rich-toolbar" role="toolbar" aria-label="Content formatting toolbar">
      <fieldset disabled={htmlMode} style={{ display: 'contents' }}>
      <RichButton title="Bold" active={active('bold')} onClick={() => run('toggleBold')}><Bold /></RichButton>
      <RichButton title="Italic" active={active('italic')} onClick={() => run('toggleItalic')}><Italic /></RichButton>
      <RichButton title="Underline" active={active('underline')} onClick={() => run('toggleUnderline')}><Underline /></RichButton>
      <RichButton title="Strikethrough" active={active('strike')} onClick={() => run('toggleStrike')}><Strikethrough /></RichButton>
      <span className="content-builder-divider" aria-hidden="true" />
      <select className="content-builder-format" aria-label="Text style" value={editor?.getAttributes('heading').level || 'p'} onChange={(event) => event.target.value === 'p' ? run('setParagraph') : run('setHeading', { level: Number(event.target.value) })}>
        <option value="" disabled>H Heading</option><option value="p">Paragraph</option>
        {HEADING_LEVELS.map((level) => <option key={level} value={level}>H{level} Heading</option>)}
      </select>
      <span className="content-builder-divider" aria-hidden="true" />
      <RichButton title="Bulleted list" active={active('bulletList')} onClick={() => run('toggleBulletList')}><List /></RichButton>
      <RichButton title="Numbered list" active={active('orderedList')} onClick={() => run('toggleOrderedList')}><ListOrdered /></RichButton>
      <RichButton title="Insert checkbox" active={hasCheckboxInSelection(editor)} onClick={insertCheckbox}><ListChecks /></RichButton>
      <RichButton title="Blockquote" active={active('blockquote')} onClick={() => run('toggleBlockquote')}><Quote /></RichButton>
      <RichButton title="Code block" active={active('codeBlock')} onClick={() => run('toggleCodeBlock')}><Code2 /></RichButton>
      <RichButton title="Insert table" onClick={() => { setTableOpen(true); }}><Table2 /></RichButton>
      <span className="content-builder-divider" aria-hidden="true" />
      <div className="content-builder-align" aria-label="Text alignment">
        <RichButton title="Align left" active={active({ textAlign: 'left' })} onClick={() => run('setTextAlign', 'left')}><AlignLeft /></RichButton>
        <RichButton title="Align center" active={active({ textAlign: 'center' })} onClick={() => run('setTextAlign', 'center')}><AlignCenter /></RichButton>
        <RichButton title="Align right" active={active({ textAlign: 'right' })} onClick={() => run('setTextAlign', 'right')}><AlignRight /></RichButton>
        <RichButton title="Justify" active={active({ textAlign: 'justify' })} onClick={() => run('setTextAlign', 'justify')}><AlignJustify /></RichButton>
      </div>
      <span className="content-builder-divider" aria-hidden="true" />
      <RichButton title="Insert link" onClick={() => setMedia('link')}><Link2 /></RichButton>
      <RichButton title="Insert image" onClick={() => setMedia('image')}><ImageIcon /></RichButton>
      <RichButton title="Clear formatting" onClick={() => run('unsetAllMarks')}><RemoveFormatting /></RichButton>
      <span className="content-builder-spacer" />
      <RichButton title="Undo" disabled={!editor?.can().undo()} onClick={() => run('undo')}><Undo2 /></RichButton>
      <RichButton title="Redo" disabled={!editor?.can().redo()} onClick={() => run('redo')}><Redo2 /></RichButton>
      </fieldset>
      <RichButton title="HTML view" active={htmlMode} onClick={toggleHtml}><Braces /><span>HTML</span></RichButton>
    </fieldset>
    <div ref={editorRef} hidden={htmlMode} />
    {htmlMode && <textarea className="content-builder-source" aria-label={label + ' HTML source'} value={source}
      onChange={(event) => {
        const raw = event.target.value;
        setSource(raw);
        editor.commands.setContent(DOMPurify.sanitize(raw));
      }} />}
    {media && <MediaDialog kind={media} editor={editor} close={() => setMedia('')} />}
    {tableOpen && <div className="content-builder-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setTableOpen(false); }}>
      <div className="content-builder-table-modal" role="dialog" aria-modal="true" aria-labelledby="content-table-title">
        <button type="button" className="content-builder-modal-close" aria-label="Close table dialog" onClick={() => setTableOpen(false)}>×</button>
        <h3 id="content-table-title">Insert Dynamic Table</h3>
        <p>Specify rows, columns, and preview the table.</p>
        {editor?.isActive('table') && <div className="content-builder-modal-actions">{[
          ['Add row','addRowAfter'], ['Delete row','deleteRow'], ['Add column','addColumnAfter'], ['Delete column','deleteColumn']
        ].map(([text, action]) => <button type="button" key={action} onClick={() => { run(action); setTableOpen(false); }}>{text}</button>)}</div>}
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
        const rawLayout = section.layout === 'standard' ? defaultLayout : section.layout || defaultLayout;
        const layoutOption = layoutOptions.find((option) => option.value === rawLayout) || layoutOptions[0] || DEFAULT_SECTION_LAYOUTS[0];
        const layout = layoutOption.value;
        const headingMissing = !String(section.heading || '').trim();
        const addChecklistItem = () => {
          const currentHtml = getHtml(section) || '';
          const snippet = '<ul><li><input type="checkbox" checked="checked" /> Checklist item</li></ul>';
          const nextHtml = /<\/ul>\s*$/i.test(currentHtml.trim())
            ? currentHtml.trim().replace(/<\/ul>\s*$/i, '<li><input type="checkbox" checked="checked" /> Checklist item</li></ul>')
            : `${currentHtml}${snippet}`;
          update(index, (current) => withHtml(current, nextHtml));
        };
        return <section className="content-builder-card" data-layout={layout} key={section.id || `section-${index}`}>
          <header className="content-builder-card-head">
            <span className="content-builder-number">#{index + 1}</span>
            <strong>{section.heading || 'New Section Heading'}</strong>
            <span className="content-builder-type" data-layout={layout}>{layoutOption.badge || layout.toUpperCase()}</span>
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
          <div className="content-builder-layout-banner" data-layout={layout}>
            <div className="content-builder-layout-summary">
              <span className="content-builder-layout-pill" data-layout={layout}>{layoutOption.label}</span>
              <span className="content-builder-layout-hint">{layoutOption.hint || 'Custom section layout active.'}</span>
            </div>
            {layout === 'checklist' && (
              <button type="button" className="seo-btn seo-btn-sm content-builder-checklist-btn" onClick={addChecklistItem}>
                <ListChecks aria-hidden="true" />Add Blue Tick Item
              </button>
            )}
          </div>
          {layout === 'cta' && (
            <div className="content-builder-cta-fields">
              <label>CTA Button Text
                <input
                  className="seo-input"
                  placeholder="e.g. Get Free Construction Estimate"
                  value={section.cta?.text || ''}
                  onChange={(event) => update(index, (current) => ({ ...current, cta: { ...(current.cta || {}), text: event.target.value } }))}
                />
              </label>
              <label>CTA Button Link
                <input
                  className="seo-input"
                  placeholder="https://www.mtboss.in/calculator or #contact"
                  value={section.cta?.href || ''}
                  onChange={(event) => update(index, (current) => ({ ...current, cta: { ...(current.cta || {}), href: event.target.value } }))}
                />
              </label>
            </div>
          )}
          <div className="content-builder-body" data-layout={layout}>Body Text / Explanation <span>(Blank lines represent paragraph breaks)</span>
            <ContentRichTextEditor label={`Section ${index + 1} body`} html={getHtml(section)} onChange={(html) => update(index, (current) => withHtml(current, html))} />
          </div>
        </section>;
      })}
    </div>
    <button type="button" className="content-builder-add" onClick={add}><Plus aria-hidden="true" />Add Another Content Section</button>
  </div>;
}
