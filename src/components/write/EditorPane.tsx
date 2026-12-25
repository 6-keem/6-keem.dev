'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import TagInput from './TagInput';
import ThumbnailDropzone from './ThumbnailDropzone';
import StickyActionBar from './StickyActionBar';
import TrackPicker from './TrackPicker';
import PropertyRow, { fieldFocus } from './PropertyRow';
import CategoryPicker from './CategoryPicker';
import { PostMeta } from './types';
import EditorToolbar from './toolbar/EditorToolbar';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

type Props = {
  meta: PostMeta;
  setMeta: React.Dispatch<React.SetStateAction<PostMeta>>;
  content: string;
  setContent: (v: string) => void;

  tagInput: string;
  setTagInput: (v: string) => void;
  onTagKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  removeTag: (tag: string) => void;

  fileInputRef: React.RefObject<HTMLInputElement | null>;
  thumbnailFile: File | null;
  thumbnailPreview: string;
  isDragOver: boolean;
  setIsDragOver: (v: boolean) => void;
  onPickThumbnail: () => void;
  onDrop: React.DragEventHandler<HTMLDivElement>;
  onFiles: (files: FileList | null) => void;
  clearThumbnail: () => void;

  onPublish: () => void;
  onExit?: () => void;
  onTempSave?: () => void;

  onInsertImage?: (file: File) => Promise<void>;
};

export default function EditorPane({
  meta,
  setMeta,
  content,
  setContent,
  tagInput,
  setTagInput,
  onTagKeyDown,
  removeTag,
  fileInputRef,
  thumbnailFile,
  thumbnailPreview,
  isDragOver,
  setIsDragOver,
  onPickThumbnail,
  onDrop,
  onFiles,
  clearThumbnail,
  onPublish,
  onExit,
  onTempSave,
  onInsertImage,
}: Props) {
  const descRef = useRef<HTMLTextAreaElement | null>(null);
  const contentRef = useRef<HTMLTextAreaElement | null>(null);
  const [metaOpen, setMetaOpen] = useState(true);

  const summary = [meta.category, meta.trackName, `태그 ${meta.tags.length}개`].filter(Boolean).join(' · ');

  const autoResize = (el: HTMLTextAreaElement | null) => {
    if (!el) return;

    // 스크롤 컨테이너 탐색 (overflow-y-auto인 부모)
    const scroller = el.closest('.overflow-y-auto') as HTMLElement | null;
    const savedScrollTop = scroller?.scrollTop ?? 0;

    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;

    // 높이 재계산 후 스크롤 위치 복원
    if (scroller) {
      scroller.scrollTop = savedScrollTop;
    }
  };

  // A hidden textarea has no height to measure, so measure again when the details open.
  useLayoutEffect(() => {
    autoResize(descRef.current);
  }, [meta.desc, metaOpen]);

  useLayoutEffect(() => {
    autoResize(contentRef.current);
  }, [content]);

  return (
    <section className="h-full min-h-0 bg-card border-r border-border flex flex-col">
      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
        <div className="px-8 pt-8 pb-10">
          <input
            value={meta.title}
            onChange={(e) => setMeta((m) => ({ ...m, title: e.target.value }))}
            placeholder="제목을 입력하세요"
            aria-label="제목"
            className={cn(
              'block w-full min-w-0 border-0 bg-transparent p-0 text-3xl font-extrabold leading-[1.3] text-foreground placeholder:text-muted-foreground',
              fieldFocus,
            )}
          />

          <button
            type="button"
            onClick={() => setMetaOpen((v) => !v)}
            aria-expanded={metaOpen}
            aria-controls="post-details"
            className="mt-5 flex max-w-full items-center gap-1.5 rounded-sm py-1.5 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronDown className={cn('h-3.5 w-3.5 shrink-0', metaOpen ? '' : '-rotate-90')} />
            <span className="shrink-0 font-semibold">글 정보</span>
            <span className="truncate text-muted-foreground">{summary}</span>
          </button>

          <div id="post-details" hidden={!metaOpen} className="pb-3 pt-1.5">
            <TagInput tags={meta.tags} tagInput={tagInput} setTagInput={setTagInput} onTagKeyDown={onTagKeyDown} removeTag={removeTag} />

            <PropertyRow label="설명" htmlFor="post-desc" className="items-start [&>label]:pt-2.5">
              <textarea
                id="post-desc"
                ref={descRef}
                value={meta.desc}
                onChange={(e) => {
                  setMeta((m) => ({ ...m, desc: e.target.value }));
                  autoResize(e.currentTarget);
                }}
                placeholder="포스트를 한 줄로 소개해보세요."
                className={cn(
                  'block w-full resize-none overflow-hidden border-0 bg-transparent px-0 py-2.5 text-sm leading-5 text-foreground placeholder:text-muted-foreground scrollbar-hide',
                  fieldFocus,
                )}
                rows={1}
              />
            </PropertyRow>

            <PropertyRow label="카테고리" htmlFor="post-category">
              <CategoryPicker category={meta.category} onChange={(name) => setMeta((m) => ({ ...m, category: name }))} />
            </PropertyRow>

            <PropertyRow label="트랙" htmlFor="post-track">
              <TrackPicker trackId={meta.trackId} onChange={(id, name) => setMeta((m) => ({ ...m, trackId: id, trackName: name }))} />
            </PropertyRow>

            <ThumbnailDropzone
              thumbnailFile={thumbnailFile}
              thumbnailPreview={thumbnailPreview}
              isDragOver={isDragOver}
              setIsDragOver={setIsDragOver}
              onPickThumbnail={onPickThumbnail}
              onDrop={onDrop}
              onFiles={onFiles}
              clearThumbnail={clearThumbnail}
              fileInputRef={fileInputRef}
            />

            <PropertyRow label="홈 노출" htmlFor="post-hero">
              <div className="flex items-center gap-2">
                <Switch id="post-hero" checked={meta.isHero} onCheckedChange={(v) => setMeta((m) => ({ ...m, isHero: v }))} />
                <label htmlFor="post-hero" className="cursor-pointer text-[13px] text-muted-foreground">
                  홈 상단 슬라이더에 표시
                </label>
              </div>
            </PropertyRow>
          </div>

          <div className="mt-2">
            <div className="sticky top-0 z-30 border-y border-border bg-card">
              <EditorToolbar content={content} setContent={setContent} />
            </div>

            <textarea
              ref={contentRef}
              id="post-content-textarea"
              aria-label="본문"
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                autoResize(e.currentTarget);
              }}
              className="mt-6 min-h-[70vh] w-full resize-none border-0 bg-transparent p-0 font-pretendard text-[1.05rem] leading-8 text-foreground outline-hidden placeholder:text-muted-foreground overflow-hidden scrollbar-hide"
              spellCheck={false}
              placeholder="당신의 이야기를 적어보세요..."
              onDrop={async (e) => {
                const f = e.dataTransfer.files?.[0];
                if (f && f.type.startsWith('image/')) {
                  e.preventDefault();
                  await onInsertImage?.(f);
                }
              }}
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes('Files')) e.preventDefault();
              }}
              onPaste={async (e) => {
                const items = e.clipboardData?.items;
                if (!items) return;
                for (const it of items) {
                  if (it.type.startsWith('image/')) {
                    const f = it.getAsFile();
                    if (f) {
                      e.preventDefault();
                      await onInsertImage?.(f);
                    }
                    break;
                  }
                }
              }}
            />
          </div>
        </div>
      </div>

      <div className="shrink-0 border-t border-border bg-card/85 backdrop-blur-sm">
        <StickyActionBar onExit={onExit} onTempSave={onTempSave} onPublish={onPublish} />
      </div>
    </section>
  );
}
