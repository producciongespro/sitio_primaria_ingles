import React, { useEffect, useState, useCallback, useRef } from 'react';
import { resolveAssetUrl } from '../../utils/assetUrl';
import {
  X,
  FileText,
  Headphones,
  PlayCircle,
  Presentation,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  Loader2
} from 'lucide-react';

export default function MediaModal({ media, onClose, modalTitle = 'Resource' }) {
  const [isClosing, setIsClosing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPdfLoading, setIsPdfLoading] = useState(true);
  const closeTimerRef = useRef(null);

  const triggerClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
    closeTimerRef.current = setTimeout(() => {
      onClose();
    }, 180);
  }, [isClosing, onClose]);

  useEffect(() => {
    setIsClosing(false);
    setIsExpanded(false);
    setIsPdfLoading(true);
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, [media]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') triggerClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerClose]);

  if (!media) return null;

  const { tipo, ruta, title, description } = media;

  // Format YouTube URLs to /embed/
  const formatYouTubeUrl = (url) => {
    if (!url) return '';
    if (url.includes('youtube.com/embed/')) return url;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|(?:embed|v)\/))([\w-]{11})/);
    if (match && match[1]) {
      return `https://www.youtube.com/embed/${match[1]}`;
    }
    return url;
  };

  const isAudio = tipo === 'mp3' || (ruta && ruta.toLowerCase().endsWith('.mp3'));
  const isYouTube = tipo === 'youtube' || (ruta && (ruta.includes('youtube.com') || ruta.includes('youtu.be')));
  const isPdf = tipo === 'pdf' || (ruta && ruta.toLowerCase().endsWith('.pdf'));
  const isPpt = tipo === 'ppt' || (ruta && (ruta.toLowerCase().endsWith('.ppt') || ruta.toLowerCase().endsWith('.pptx')));

  const normalizedRuta = resolveAssetUrl(ruta);

  const mediaBadge = isPdf
    ? { label: 'PDF', Icon: FileText, color: 'bg-[#D269D2]/15 text-[#9C27B0] border-[#D269D2]/30' }
    : isAudio
      ? { label: 'Audio', Icon: Headphones, color: 'bg-[#38AF9B]/15 text-[#12724C] border-[#38AF9B]/35' }
      : isYouTube
        ? { label: 'Video', Icon: PlayCircle, color: 'bg-rose-100 text-rose-700 border-rose-200' }
        : isPpt
          ? { label: 'PPT', Icon: Presentation, color: 'bg-amber-100 text-amber-800 border-amber-200' }
          : { label: 'Resource', Icon: FileText, color: 'bg-[#38AF9B]/15 text-[#12724C] border-[#38AF9B]/35' };

  const BadgeIcon = mediaBadge.Icon;
  const canExpand = isPdf || isYouTube;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/65 backdrop-blur-sm ${
        isClosing ? 'modal-backdrop-exit' : 'modal-backdrop-enter'
      }`}
      onClick={triggerClose}
      role="dialog"
      aria-modal="true"
      aria-label={title || modalTitle}
    >
      <div
        className={`relative bg-white rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.35)] ring-1 ring-[#38AF9B]/30 overflow-hidden flex flex-col transition-all duration-300 ease-out ${
          isExpanded
            ? 'max-w-6xl w-full h-[94vh]'
            : isPdf
              ? 'max-w-4xl w-full max-h-[92vh]'
              : 'max-w-3xl w-full max-h-[90vh]'
        } ${isClosing ? 'modal-panel-exit' : 'modal-panel-enter'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Animated Top Accent Ribbon */}
        <div className="modal-accent-bar h-1.5 w-full shrink-0" />

        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-gradient-to-r from-[#E5EFEA] via-[#d7ebe3] to-[#f3e3f3] border-b border-[#b1d3c6]/70 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/90 border border-[#b1d3c6] shadow-sm flex items-center justify-center shrink-0 text-[#12724C]">
              <BadgeIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h5 className="modal-title font-semibold text-base sm:text-lg text-[#12724C] truncate no-underline">
                  {title || modalTitle}
                </h5>
                <span
                  className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide border shrink-0 ${mediaBadge.color}`}
                >
                  {mediaBadge.label}
                </span>
              </div>
              {description && (
                <p className="text-xs text-[#545352] truncate mt-0.5">
                  {description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {canExpand && (
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="w-9 h-9 rounded-full bg-white/80 hover:bg-white text-[#12724C] border border-[#b1d3c6]/80 shadow-sm flex items-center justify-center transition-all duration-200 hover:scale-105"
                title={isExpanded ? 'Restore size' : 'Expand window'}
                aria-label={isExpanded ? 'Restore size' : 'Expand window'}
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={triggerClose}
              className="w-9 h-9 rounded-full bg-white/80 hover:bg-[#D269D2] hover:text-white text-slate-700 border border-[#b1d3c6]/80 shadow-sm flex items-center justify-center transition-all duration-200 hover:rotate-90"
              title="Close (ESC)"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div
          className={`overflow-y-auto flex-1 flex flex-col items-center justify-center bg-[#f4f8f6] ${
            isPdf ? 'p-3 sm:p-4' : 'p-6 min-h-[250px]'
          }`}
        >
          {isAudio && (
            <div className="w-full max-w-lg bg-white rounded-2xl border border-[#b1d3c6]/70 shadow-sm p-6 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#38AF9B] to-[#12724C] text-white flex items-center justify-center shadow-md">
                <Headphones className="w-7 h-7" />
              </div>
              <audio
                controls
                autoPlay
                preload="auto"
                src={normalizedRuta}
                className="w-full focus:outline-none"
              >
                Your browser does not support the audio element.
              </audio>
            </div>
          )}

          {isYouTube && (
            <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-lg ring-1 ring-slate-200">
              <iframe
                src={formatYouTubeUrl(ruta)}
                title={title || 'YouTube video'}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          )}

          {isPdf && (
            <div
              className={`relative w-full ${
                isExpanded ? 'h-full min-h-[420px]' : 'h-[64vh] min-h-[420px]'
              } flex flex-col bg-white rounded-xl overflow-hidden border border-[#b1d3c6]/80 shadow-inner transition-all duration-300`}
            >
              {isPdfLoading && (
                <div className="modal-pdf-shimmer absolute inset-0 z-10 flex flex-col items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/95 border border-[#b1d3c6] shadow-sm flex items-center justify-center text-[#12724C]">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                  <p className="text-sm font-medium text-[#12724C]">
                    Loading PDF document...
                  </p>
                </div>
              )}
              <iframe
                src={normalizedRuta}
                title={title || 'PDF Document'}
                onLoad={() => setIsPdfLoading(false)}
                className={`w-full flex-1 border-0 transition-opacity duration-300 ${
                  isPdfLoading ? 'opacity-0' : 'opacity-100'
                }`}
              />
            </div>
          )}

          {isPpt && (
            <div className="bg-white rounded-2xl border border-[#b1d3c6]/70 shadow-sm text-center p-8 space-y-4 max-w-md w-full">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Presentation className="w-7 h-7" />
              </div>
              <p className="text-slate-700 font-medium">
                Interactive PowerPoint Presentation
              </p>
              <a
                href={normalizedRuta}
                download
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#12724C] text-white rounded-xl font-medium hover:bg-[#0e5c3d] transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
              >
                <Download className="w-4 h-4" />
                Download Presentation (.pptx)
              </a>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 bg-white border-t border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-400">
            <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-500 font-sans text-[11px]">
              ESC
            </kbd>
            to close
          </span>

          {normalizedRuta && (
            <div className="flex items-center gap-2 ml-auto">
              <a
                href={normalizedRuta}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#12724C] bg-[#E5EFEA] hover:bg-[#d2e5dc] border border-[#b1d3c6] transition-all duration-200 hover:-translate-y-0.5"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open in new tab</span>
              </a>
              <a
                href={normalizedRuta}
                download
                className="btn-shimmer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#12724C] to-[#38AF9B] hover:from-[#0f5f3f] hover:to-[#2e9987] shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
