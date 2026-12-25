'use client';

import { useTags } from '@/hooks/use-tags';
import { useThumbnail } from '@/hooks/use-thumbnail';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PostMeta } from './types';
import EditorPane from './EditorPane';
import PreviewPane from './PreviewPane';
import PublishConfirmDialog from './PublishConfirmDialog';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import Dock, { DockSeparator } from '@/components/admin/Dock';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface WriteClientProps {
  postId: string | null;
}

type UploadResponse = { url: string; path: string };

const DRAFT_KEY = (postId: string | null) => `editor-draft:${postId ?? 'new'}`;

// Edits made while the restore offer is still open go here, so the older draft stays untouched.
const ASIDE_KEY = (postId: string | null) => `${DRAFT_KEY(postId)}:unrestored`;

const EMPTY_META: PostMeta = { title: '', tags: [], desc: '', trackId: null, trackName: '', thumbnailUrl: '', category: '', isHero: false };

// Field-by-field so key order never makes two equal posts look different.
const snapshot = (m: PostMeta, c: string) =>
  JSON.stringify([m.title, m.desc, m.category, m.tags, m.trackId, m.thumbnailUrl ?? '', !!m.isHero, c]);

type Draft = { meta: PostMeta; content: string; savedAt: number };

const readDraft = (key: string): Draft | null => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Draft;
    return parsed?.meta && typeof parsed.content === 'string' ? parsed : null;
  } catch (e) {
    console.error(e);
    return null;
  }
};

export default function WriteClient({ postId }: WriteClientProps) {
  const router = useRouter();

  const [meta, setMeta] = useState<PostMeta>(EMPTY_META);
  const [content, setContent] = useState<string>(``);

  const metaRef = useRef(meta);
  const contentRef = useRef(content);
  const draftRestoredRef = useRef(false);
  // Snapshot of what the server has (or the empty form); a draft is only kept when it differs.
  const baselineRef = useRef(snapshot(EMPTY_META, ''));
  // True while a restore offer is open, so the autosave does not overwrite the stored draft.
  const offerPendingRef = useRef(false);
  const publishedRef = useRef(false);
  // Id of a post created by this editor session, so saving again updates it.
  const createdIdRef = useRef<number | null>(null);
  const savingRef = useRef(false);

  const thumb = useThumbnail();

  const tags = useTags({
    tags: meta.tags,
    setTags: (next) => setMeta((m) => ({ ...m, tags: next })),
  });

  const uploadImage = async (file: File): Promise<UploadResponse> => {
    const form = new FormData();
    form.append('file', file);

    const res = await fetch('/api/uploads/images', { method: 'POST', body: form });
    if (!res.ok) throw new Error(await res.text());
    return (await res.json()) as UploadResponse;
  };

  const onThumbnailFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('이미지 파일만 업로드할 수 있어요');
      return;
    }

    try {
      toast.message('썸네일 업로드 중...');
      const { url } = await uploadImage(file);

      setMeta((m) => ({ ...m, thumbnailUrl: url }));
      thumb.setThumbnailPreview?.(url);

      toast.success('썸네일 업로드 완료');
    } catch (e) {
      console.error(e);
      toast.error('썸네일 업로드 실패');
    }
  };

  const clearThumbnail = () => {
    setMeta((m) => ({ ...m, thumbnailUrl: '' }));
    thumb.clearThumbnail();
  };

  useEffect(() => {
    metaRef.current = meta;
  }, [meta]);

  useEffect(() => {
    contentRef.current = content;
  }, [content]);

  useEffect(() => {
    if (postId) {
      (async () => {
        const res = await fetch(`/api/admin/posts/${postId}`, { method: 'GET' });
        if (!res.ok) {
          toast.error('게시글을 불러오지 못했어요');
          return;
        }
        const data = await res.json();

        baselineRef.current = snapshot(data.meta, data.content);
        publishedRef.current = !!data.post?.published;
        setMeta(data.meta);
        setContent(data.content);

        const thumbUrl = data.meta?.thumbnailUrl || data.thumbnailUrl || '';
        thumb.setThumbnailPreview?.(thumbUrl);

        // Never replace the server text with a local draft on its own: offer it.
        const draft = readDraft(DRAFT_KEY(postId)) ?? readDraft(ASIDE_KEY(postId));
        if (draft && snapshot(draft.meta, draft.content) !== baselineRef.current) {
          offerPendingRef.current = true;
          const when = new Date(draft.savedAt).toLocaleString('ko-KR');
          toast(`저장하지 않은 로컬 임시 글이 있어요 (${when})`, {
            id: `draft-offer-${postId}`,
            duration: Infinity,
            action: {
              label: '복원',
              onClick: () => {
                offerPendingRef.current = false;
                setMeta(draft.meta);
                setContent(draft.content);
                thumb.setThumbnailPreview?.(draft.meta.thumbnailUrl ?? '');
              },
            },
            cancel: {
              label: '버리기',
              onClick: () => {
                offerPendingRef.current = false;
                localStorage.removeItem(DRAFT_KEY(postId));
                localStorage.removeItem(ASIDE_KEY(postId));
              },
            },
            onDismiss: () => {
              offerPendingRef.current = false;
            },
          });
        } else if (draft) {
          localStorage.removeItem(DRAFT_KEY(postId));
          localStorage.removeItem(ASIDE_KEY(postId));
        }
        draftRestoredRef.current = true;
      })();
      return;
    }

    try {
      const raw = localStorage.getItem(DRAFT_KEY(null));
      if (raw) {
        const parsed = JSON.parse(raw) as { meta: PostMeta; content: string; savedAt: number };
        if (parsed?.meta && typeof parsed.content === 'string') {
          setMeta(parsed.meta);
          setContent(parsed.content);
          if (parsed.meta.thumbnailUrl) thumb.setThumbnailPreview?.(parsed.meta.thumbnailUrl);
          toast.success('이전 작성 중이던 글을 복원했어요', {
            action: {
              label: '버리기',
              onClick: () => {
                localStorage.removeItem(DRAFT_KEY(null));
                setMeta(EMPTY_META);
                setContent('');
                thumb.setThumbnailPreview?.('');
              },
            },
          });
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      draftRestoredRef.current = true;
    }
  }, [postId]);

  useEffect(() => {
    if (!draftRestoredRef.current) return;
    const handle = setTimeout(() => {
      try {
        if (offerPendingRef.current) {
          // Back up new edits without touching the draft being offered.
          if (snapshot(meta, content) !== baselineRef.current) {
            localStorage.setItem(ASIDE_KEY(postId), JSON.stringify({ meta, content, savedAt: Date.now() }));
          }
          return;
        }
        if (snapshot(meta, content) === baselineRef.current) {
          localStorage.removeItem(DRAFT_KEY(postId));
          return;
        }
        localStorage.setItem(
          DRAFT_KEY(postId),
          JSON.stringify({ meta, content, savedAt: Date.now() })
        );
      } catch (e) {
        console.error(e);
      }
    }, 500);
    return () => clearTimeout(handle);
  }, [meta, content, postId]);

  const insertAtCursor = (markdown: string) => {
    const el = document.querySelector<HTMLTextAreaElement>('#post-content-textarea');
    if (!el) {
      setContent((prev) => prev + '\n' + markdown + '\n');
      return;
    }

    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;

    const next = content.slice(0, start) + markdown + content.slice(end);
    setContent(next);

    requestAnimationFrame(() => {
      el.focus();
      const pos = start + markdown.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const onInsertImage = async (file: File) => {
    if (!file.type.startsWith('image/')) return;

    try {
      toast.message('이미지 업로드 중...');
      const { url } = await uploadImage(file);

      const alt = file.name.replace(/\.[^/.]+$/, '');
      insertAtCursor(`\n![${alt}](${url})\n`);

      toast.success('이미지 삽입 완료');
    } catch (e) {
      console.error(e);
      toast.error('이미지 업로드 실패');
    }
  };

  const save = useCallback(
    async (published: boolean, payload?: { meta: PostMeta; content: string }) => {
      const m = payload?.meta ?? metaRef.current;
      const c = payload?.content ?? contentRef.current;

      if (!m.title.trim()) {
        toast.error('제목을 입력해주세요');
        return false;
      }

      if (published) {
        if (!m.thumbnailUrl) {
          toast.error('썸네일 이미지를 입력해주세요');
          return false;
        }
      }

      const form = new FormData();
      form.append('meta', JSON.stringify(m));
      form.append('content', c);
      form.append('published', String(published));

      if (savingRef.current) return false;
      savingRef.current = true;
      try {
        const id = postId ?? (createdIdRef.current !== null ? String(createdIdRef.current) : null);
        const url = id ? `/api/admin/posts/${id}` : '/api/admin/posts';
        const method = id ? 'PATCH' : 'POST';

        const res = await fetch(url, { method, body: form });
        if (!res.ok) {
          const err = await res.json().catch(() => null);
          console.error(err);
          toast.error(err?.message ?? (id ? '게시글 저장(수정)이 실패했어요' : '게시글 저장이 실패했어요'));
          return false;
        }

        if (!id) {
          const json = await res.json().catch(() => null);
          createdIdRef.current = json?.data?.post?.id ?? null;
        }
        publishedRef.current = published;
        baselineRef.current = snapshot(m, c);

        try {
          localStorage.removeItem(DRAFT_KEY(postId));
          localStorage.removeItem(ASIDE_KEY(postId));
        } catch (e) {
          console.error(e);
        }

        toast.success(published ? (id ? '수정 완료!' : '게시 완료!') : '임시저장 완료!');
        return true;
      } finally {
        savingRef.current = false;
      }
    },
    [postId]
  );

  const hasUnsavedChanges = () => snapshot(metaRef.current, contentRef.current) !== baselineRef.current;

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges()) e.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  const [exitOpen, setExitOpen] = useState(false);
  const [draftOpen, setDraftOpen] = useState(false);

  const exit = () => router.push('/');

  const onExit = () => {
    if (hasUnsavedChanges()) setExitOpen(true);
    else exit();
  };

  const [publishOpen, setPublishOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const onPublish = () => setPublishOpen(true);

  const confirmPublish = async () => {
    setPublishing(true);
    try {
      const ok = await save(true);
      if (ok) {
        setPublishOpen(false);
        router.push('/');
      }
    } finally {
      setPublishing(false);
    }
  };

  const saveDraft = async () => {
    const ok = await save(false);
    if (ok) router.push('/');
  };

  const onTempSave = () => {
    // Saving as a draft takes a live post offline, so make that an explicit choice.
    if ((postId || createdIdRef.current !== null) && publishedRef.current) setDraftOpen(true);
    else saveDraft();
  };

  return (
    <main className="fixed inset-0 z-50 overflow-hidden bg-background">
      <div className="h-full w-full grid grid-cols-2 min-h-0">
        <EditorPane
          meta={meta}
          setMeta={setMeta}
          content={content}
          setContent={setContent}
          tagInput={tags.tagInput}
          setTagInput={tags.setTagInput}
          onTagKeyDown={tags.onTagKeyDown}
          removeTag={tags.removeTag}
          fileInputRef={thumb.fileInputRef}
          thumbnailFile={thumb.thumbnailFile}
          thumbnailPreview={thumb.thumbnailPreview}
          isDragOver={thumb.isDragOver}
          setIsDragOver={thumb.setIsDragOver}
          onPickThumbnail={thumb.onPickThumbnail}
          onDrop={(e) => {
            e.preventDefault();
            thumb.setIsDragOver(false);
            onThumbnailFiles(e.dataTransfer.files);
          }}
          onFiles={onThumbnailFiles}
          clearThumbnail={clearThumbnail}
          onInsertImage={onInsertImage}
        />

        <PreviewPane meta={meta} content={content} thumbnailPreview={thumb.thumbnailPreview} />
      </div>

      <Dock>
        <Button variant="ghost" className="h-10 rounded-full px-2.5 md:px-3.5" onClick={onExit}>
          나가기
        </Button>
        <DockSeparator />
        <Button variant="ghost" className="h-10 rounded-full px-2.5 md:px-3.5" onClick={onTempSave}>
          임시저장
        </Button>
        <Button className="h-10 rounded-full px-3 font-semibold shadow-none md:px-[18px]" onClick={onPublish}>
          게시하기
        </Button>
      </Dock>

      <PublishConfirmDialog
        open={publishOpen}
        onOpenChange={(v) => !publishing && setPublishOpen(v)}
        onConfirm={confirmPublish}
        isUpdate={!!postId}
        loading={publishing}
      />
      <ConfirmDialog
        open={exitOpen}
        onOpenChange={setExitOpen}
        title="저장하지 않고 나갈까요?"
        description="저장하지 않은 변경사항이 있어요. 작성 중인 내용은 이 브라우저에 임시 보관돼요."
        cancelLabel="계속 작성"
        confirmLabel="나가기"
        onConfirm={exit}
      />
      <ConfirmDialog
        open={draftOpen}
        onOpenChange={setDraftOpen}
        title="글을 비공개로 전환할까요?"
        description="이미 게시된 글이에요. 임시저장하면 방문자에게 보이지 않아요. 공개 상태로 수정을 반영하려면 취소하고 게시하기를 눌러 주세요."
        cancelLabel="취소"
        confirmLabel="비공개로 저장"
        onConfirm={saveDraft}
      />
    </main>
  );
}
