'use client';

import { useRef } from 'react';
import { Maximize2, X } from 'lucide-react';
import { figureSrc, figureSrcSet } from '@/lib/figures';
import { RichText } from '../RichText';

export interface FigureData {
  // Public path without width or extension (see lib/figures.ts).
  src: string;
  alt: string;
  caption?: string;
  // Intrinsic size, so the page keeps the image's space before it loads.
  width: number;
  height: number;
}

/**
 * An illustration with its caption. The image's own text is small at column
 * width, so a tap opens it full screen (scrollable sideways on phones).
 */
export function Figure({ figure }: { figure: FigureData }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <figure className="my-4 overflow-hidden rounded-xl border border-line bg-paper/60">
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="group relative block w-full cursor-zoom-in bg-[#0e1322]"
        aria-label={`Enlarge: ${figure.alt}`}
      >
        <img
          src={figureSrc(figure.src, 1400)}
          srcSet={figureSrcSet(figure.src)}
          sizes="(min-width: 1024px) 720px, 100vw"
          width={figure.width}
          height={figure.height}
          alt={figure.alt}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full"
        />
        {/* Top right: the margin the illustrations leave clear of their content. */}
        <span
          aria-hidden
          className="absolute right-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-black/60 p-1.5 text-[11.5px] font-medium text-white/90 transition-colors group-hover:bg-black/80 group-hover:text-white sm:px-2.5 sm:py-1"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Enlarge</span>
        </span>
      </button>
      {figure.caption && (
        <figcaption className="px-3.5 py-3 text-[12.5px] leading-snug text-muted sm:px-4">
          <RichText text={figure.caption} />
        </figcaption>
      )}

      <dialog
        ref={dialog}
        aria-label={figure.alt}
        className="m-0 h-full max-h-none w-full max-w-none border-0 bg-[#070a12] p-0 text-white backdrop:bg-black/80"
        onClick={(e) => {
          // A click on the dark surround closes it; a click on the image does not.
          if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.surround) close();
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex shrink-0 items-center justify-between gap-3 p-2 pl-4">
            <span className="text-xs text-white/60 sm:invisible">Swipe sideways to see it all</span>
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm text-white/85 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden />
              Close
            </button>
          </div>
          <div data-surround="1" className="flex min-h-0 flex-1 items-start overflow-auto px-3 pb-4 sm:items-center sm:justify-center">
            <img
              src={figureSrc(figure.src, 2000)}
              alt=""
              width={figure.width}
              height={figure.height}
              loading="lazy"
              className="mx-auto h-auto w-[1150px] max-w-none sm:max-h-[calc(100dvh-4.5rem)] sm:w-auto sm:max-w-full"
            />
          </div>
        </div>
      </dialog>
    </figure>
  );
}
