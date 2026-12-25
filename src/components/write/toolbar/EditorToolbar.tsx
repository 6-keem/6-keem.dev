'use client';
import CalloutButton from './CalloutButton';
import HighlightButton from './HighlightButton';
import QuotationButton from './QuotationButton';
import ReferencesButton from './ReferencesButton';
import TableButton from './TableButton';
import YouTubeButton from './YouTubeButton';

type EditorToolbarProps = {
  content: string;
  setContent: (v: string) => void;
  textareaId?: string;
};

export default function EditorToolbar({ content, setContent, textareaId = 'post-content-textarea' }: EditorToolbarProps) {
  const separator = <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-border" />;

  return (
    <div className="-mx-2 flex flex-wrap items-center gap-0.5 py-1.5">
      <CalloutButton content={content} setContent={setContent} textareaId={textareaId} />
      <QuotationButton content={content} setContent={setContent} textareaId={textareaId} />
      <TableButton content={content} setContent={setContent} textareaId={textareaId} />
      {separator}
      <HighlightButton content={content} setContent={setContent} textareaId={textareaId} />
      {separator}
      <YouTubeButton content={content} setContent={setContent} textareaId={textareaId} />
      <ReferencesButton content={content} setContent={setContent} textareaId={textareaId} />
    </div>
  );
}
