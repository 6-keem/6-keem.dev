'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import PropertyRow from './PropertyRow';

type Props = {
  thumbnailFile: File | null;
  thumbnailPreview: string;
  isDragOver: boolean;
  setIsDragOver: (v: boolean) => void;
  onPickThumbnail: () => void;
  onDrop: React.DragEventHandler<HTMLDivElement>;
  onFiles: (files: FileList | null) => void;
  clearThumbnail: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
};

export default function ThumbnailDropzone({
  thumbnailFile,
  thumbnailPreview,
  isDragOver,
  setIsDragOver,
  onPickThumbnail,
  onDrop,
  onFiles,
  clearThumbnail,
  fileInputRef,
}: Props) {
  const action = 'px-2.5 text-[13px] text-muted-foreground';

  return (
    <PropertyRow
      label="썸네일"
      labelId="post-thumbnail-label"
      role="group"
      aria-labelledby="post-thumbnail-label"
      className={cn('-mx-2 rounded-md px-2', isDragOver && 'bg-accent outline-dashed outline-2 outline-primary')}
      onDragEnter={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        // Moving between children of the row is not leaving it.
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsDragOver(false);
      }}
      onDrop={onDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          onFiles(e.target.files);
          // Lets the same file be picked again after it is removed.
          e.target.value = '';
        }}
      />

      <div className="flex items-center gap-2 py-1.5">
        {thumbnailPreview ? (
          <>
            <img src={thumbnailPreview} alt="썸네일 미리보기" className="h-10 w-16 shrink-0 rounded-sm border border-border object-cover" />
            <Button type="button" variant="ghost" size="sm" className={action} onClick={onPickThumbnail}>
              변경
            </Button>
            <Button type="button" variant="ghost" size="sm" className={action} onClick={clearThumbnail}>
              제거
            </Button>
          </>
        ) : (
          <Button type="button" variant="ghost" size="sm" className={cn(action, '-ml-2.5')} onClick={onPickThumbnail}>
            이미지 추가
          </Button>
        )}
        {thumbnailFile ? <span className="min-w-0 truncate text-xs text-muted-foreground">{thumbnailFile.name}</span> : null}
      </div>
    </PropertyRow>
  );
}
