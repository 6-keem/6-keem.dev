'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  anchorId?: string;
}

function pageHref(basePath: string, page: number) {
  return page === 1 ? basePath : `${basePath}?page=${page}`;
}

export default function Pagination({ currentPage, totalPages, basePath, anchorId }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  const baseBtn = 'w-8 h-8 rounded-md flex items-center justify-center text-sm font-medium transition-colors';

  // Real links so crawlers and keyboards can follow them; the click only adds the smooth scroll.
  const onClick = (page: number) => (e: React.MouseEvent) => {
    if (page === currentPage) {
      e.preventDefault();
      return;
    }
    if (anchorId) {
      document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex items-center justify-center gap-1 pt-10">
      {canPrev ? (
        <Link
          href={pageHref(basePath, currentPage - 1)}
          scroll={false}
          onClick={onClick(currentPage - 1)}
          className={`${baseBtn} text-muted-foreground hover:bg-secondary`}
          aria-label="이전 페이지"
          rel="prev"
        >
          <ChevronLeft size={16} />
        </Link>
      ) : (
        <span role="link" aria-disabled="true" className={`${baseBtn} text-muted-foreground/40 cursor-default`} aria-label="이전 페이지">
          <ChevronLeft size={16} />
        </span>
      )}
      {pages.map((p) => (
        <Link
          key={p}
          href={pageHref(basePath, p)}
          scroll={false}
          onClick={onClick(p)}
          aria-current={p === currentPage ? 'page' : undefined}
          className={`${baseBtn} ${
            p === currentPage ? 'bg-secondary text-foreground font-bold' : 'text-muted-foreground hover:bg-secondary'
          }`}
        >
          {p}
        </Link>
      ))}
      {canNext ? (
        <Link
          href={pageHref(basePath, currentPage + 1)}
          scroll={false}
          onClick={onClick(currentPage + 1)}
          className={`${baseBtn} text-muted-foreground hover:bg-secondary`}
          aria-label="다음 페이지"
          rel="next"
        >
          <ChevronRight size={16} />
        </Link>
      ) : (
        <span role="link" aria-disabled="true" className={`${baseBtn} text-muted-foreground/40 cursor-default`} aria-label="다음 페이지">
          <ChevronRight size={16} />
        </span>
      )}
    </div>
  );
}
