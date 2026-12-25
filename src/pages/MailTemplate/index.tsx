import React, { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import { Bold, Italic, Underline as UnderlineIcon, AlignLeft, AlignCenter, AlignRight, List, ListOrdered, Link as LinkIcon, Eye, Save, RotateCcw, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import DOMPurify from 'dompurify';
import { mailTemplateService } from '../../services/mail-template.service';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import type { MailTemplate } from '../../types';

function ToolbarButton({ active, onClick, title, children }: { active?: boolean; onClick: () => void; title: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`p-1.5 rounded-lg transition-colors ${active ? 'bg-[#2878ED] text-white' : 'text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#13223D]'}`}
    >
      {children}
    </button>
  );
}

export default function MailTemplatePage() {
  const [subject, setSubject] = useState('');
  const [template, setTemplate] = useState<MailTemplate | null>(null);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [subjectError, setSubjectError] = useState('');

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({ openOnClick: false }),
      TextStyle,
      Color,
    ],
    content: '',
    editorProps: {
      attributes: { class: 'tiptap-editor' },
    },
  });

  useEffect(() => {
    mailTemplateService.list().then(response => {
      const t = response.data?.find((item: any) => item.isDefault) || response.data?.[0];
      if (t) {
        setTemplate({
          id: t.id, subject: t.emailSubject, bodyHtml: t.emailBodyHtml, bodyText: t.emailBodyPlainText,
          version: 1, createdAt: new Date(t.createdDate), updatedAt: new Date(t.updatedDate),
        });
        setSubject(t.emailSubject);
        editor?.commands.setContent(t.emailBodyHtml);
      }
    });
  }, [editor]);

  const handleSave = async () => {
    if (!subject.trim()) { setSubjectError('Subject is required'); return; }
    if (!editor || editor.isEmpty) { toast.error('Email body cannot be empty'); return; }
    setSubjectError('');
    setSaving(true);
    try {
      const bodyHtml = DOMPurify.sanitize(editor.getHTML());
      const bodyText = editor.getText();
      let response;
      if (template?.id) {
        response = await mailTemplateService.update(template.id, {
          templateName: template.subject || 'Career Application',
          emailSubject: subject.trim(), emailBodyHtml: bodyHtml, emailBodyPlainText: bodyText, isDefault: true,
        });
      } else {
        response = await mailTemplateService.create({
          templateName: 'Career Application',
          emailSubject: subject.trim(), emailBodyHtml: bodyHtml, emailBodyPlainText: bodyText, isDefault: true,
        });
      }
      const t = response.data;
      setTemplate({
        id: t.id, subject: t.emailSubject, bodyHtml: t.emailBodyHtml, bodyText: t.emailBodyPlainText,
        version: 1, createdAt: new Date(t.createdDate), updatedAt: new Date(t.updatedDate),
      });
      toast.success('Template saved successfully!');
    } catch {
      toast.error('Failed to save template');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (template) {
      setSubject(template.subject);
      editor?.commands.setContent(template.bodyHtml);
      setSubjectError('');
      toast.success('Reset to last saved version');
    }
  };

  const addLink = () => {
    const url = window.prompt('Enter URL:');
    if (url) editor?.chain().focus().setLink({ href: url }).run();
  };

  if (!editor) return null;

  return (
    <div className="mx-auto min-w-0 max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#F1F5FF]" style={{ fontFamily: 'Manrope, sans-serif' }}>Mail Template</h2>
          {template && (
            <p className="text-xs text-[#A5B3CC] flex items-center gap-1 mt-1">
              <Clock size={12} /> Last updated: {new Date(template.updatedAt).toLocaleString()}
            </p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Button className="w-full sm:w-auto" variant="secondary" size="sm" icon={<Eye size={14} />} onClick={() => setPreview(!preview)}>
            {preview ? 'Edit' : 'Preview'}
          </Button>
          <Button className="w-full sm:w-auto" variant="secondary" size="sm" icon={<RotateCcw size={14} />} onClick={handleReset}>Reset</Button>
          <Button className="col-span-2 w-full sm:w-auto" size="sm" icon={<Save size={14} />} loading={saving} onClick={handleSave}>
            {template ? 'Update' : 'Save'} Template
          </Button>
        </div>
      </div>

      {preview ? (
        <Card className="p-6">
          <h3 className="text-sm font-semibold text-[#A5B3CC] mb-2">Subject</h3>
          <p className="text-[#F1F5FF] font-medium mb-6 pb-4 border-b border-[rgba(148,163,184,0.1)]">{subject}</p>
          <h3 className="text-sm font-semibold text-[#A5B3CC] mb-3">Body</h3>
          <div
            className="max-w-none break-words text-[#F1F5FF] prose prose-invert"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(editor.getHTML()) }}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          <Card className="p-5">
            <Input
              label="Email Subject"
              value={subject}
              onChange={e => { setSubject(e.target.value); setSubjectError(''); }}
              placeholder="Enter email subject..."
              error={subjectError}
            />
          </Card>

          <Card className="overflow-hidden">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-1 p-3 border-b border-[rgba(148,163,184,0.1)] bg-[#0B1529]/50">
              <ToolbarButton active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()} title="Bold">
                <Bold size={15} />
              </ToolbarButton>
              <ToolbarButton active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()} title="Italic">
                <Italic size={15} />
              </ToolbarButton>
              <ToolbarButton active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()} title="Underline">
                <UnderlineIcon size={15} />
              </ToolbarButton>
              <div className="w-px h-5 bg-[rgba(148,163,184,0.2)] mx-1" />
              <ToolbarButton active={editor.isActive({ textAlign: 'left' })} onClick={() => editor.chain().focus().setTextAlign('left').run()} title="Align Left">
                <AlignLeft size={15} />
              </ToolbarButton>
              <ToolbarButton active={editor.isActive({ textAlign: 'center' })} onClick={() => editor.chain().focus().setTextAlign('center').run()} title="Align Center">
                <AlignCenter size={15} />
              </ToolbarButton>
              <ToolbarButton active={editor.isActive({ textAlign: 'right' })} onClick={() => editor.chain().focus().setTextAlign('right').run()} title="Align Right">
                <AlignRight size={15} />
              </ToolbarButton>
              <div className="w-px h-5 bg-[rgba(148,163,184,0.2)] mx-1" />
              <ToolbarButton active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()} title="Bullet List">
                <List size={15} />
              </ToolbarButton>
              <ToolbarButton active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()} title="Numbered List">
                <ListOrdered size={15} />
              </ToolbarButton>
              <ToolbarButton active={editor.isActive('link')} onClick={addLink} title="Add Link">
                <LinkIcon size={15} />
              </ToolbarButton>
            </div>
            <div className="p-4 min-h-[280px]">
              <EditorContent editor={editor} />
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
