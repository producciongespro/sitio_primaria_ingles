import React from 'react';
import { resolveAssetUrl } from '../../utils/assetUrl';
import {
  FileText,
  Headphones,
  PlayCircle,
  Presentation,
  ExternalLink
} from 'lucide-react';

export default function ResourceCard({ card, onSelectMedia, isTip = false, featured = false }) {
  const { title, subtitle, description, mediaType, mediaUrl, thumbnail, alt, link } = card;
  const hasFeaturedEffect = featured || isTip || (typeof title === 'string' && /^tip\s*\d+/i.test(title.trim()));
  const hasTextContent = Boolean(title || subtitle || description);
  const hasAction = Boolean(mediaUrl || (link && link.href));

  // Normalize thumbnail path (also replace Windows backslashes)
  const cleanThumb = typeof thumbnail === 'string' ? thumbnail.replace(/\\/g, '/') : '';
  const normalizedThumb = cleanThumb ? resolveAssetUrl(cleanThumb) : './img/img_documento.png';

  const isGenericBannerThumb = !cleanThumb || /(^|\/)(img_documento\.png|audio\.png)$/i.test(cleanThumb);
  const showEmptyIndicator = !hasTextContent && hasAction && isGenericBannerThumb;

  const lowerUrl = (mediaUrl || '').toLowerCase();
  const isAudio = mediaType === 'mp3' || lowerUrl.endsWith('.mp3');
  const isPdf = mediaType === 'pdf' || lowerUrl.endsWith('.pdf');
  const isYouTube = mediaType === 'youtube' || lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be');
  const isPpt = mediaType === 'ppt' || lowerUrl.endsWith('.ppt') || lowerUrl.endsWith('.pptx');

  const actionIndicator = isPdf
    ? { Icon: FileText, label: 'Open PDF' }
    : isAudio
      ? { Icon: Headphones, label: 'Listen to audio' }
      : isYouTube
        ? { Icon: PlayCircle, label: 'Watch video' }
        : isPpt
          ? { Icon: Presentation, label: 'View presentation' }
          : link && link.href
            ? { Icon: ExternalLink, label: 'Open resource' }
            : null;

  const IndicatorIcon = actionIndicator ? actionIndicator.Icon : null;

  const handleClick = () => {
    if (mediaUrl) {
      onSelectMedia({
        tipo: mediaType,
        ruta: mediaUrl,
        title: title || subtitle || 'Resource',
        description: description
      });
    } else if (link && link.href) {
      window.open(resolveAssetUrl(link.href), '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`group card-interactive ${hasFeaturedEffect ? 'tip-card-interactive' : ''} bg-[#93BCB5] rounded border border-[#82aba4] overflow-hidden shadow-sm flex flex-col h-full cursor-pointer select-none`}
    >
      {/* Top Image */}
      <div
        className={`w-full bg-[#93BCB5] overflow-hidden flex items-center justify-center ${
          !hasTextContent && !showEmptyIndicator ? 'flex-1' : ''
        }`}
      >
        <img
          src={normalizedThumb}
          alt={alt || title || 'Recurso educativo'}
          loading="lazy"
          decoding="async"
          className="card-interactive-img w-full h-auto object-cover"
          onError={(e) => {
            e.currentTarget.src = mediaType === 'mp3' ? './img/audio.png' : './img/img_documento.png';
          }}
        />
      </div>

      {/* Card Body */}
      {(hasTextContent || showEmptyIndicator) && (
        <div className="p-4 flex-1 flex flex-col justify-between">
          {hasTextContent ? (
            <div>
              {title && (
                <h4
                  className={`${
                    hasFeaturedEffect ? 'tip-title-animated' : 'text-[#12724C] font-semibold'
                  } text-lg mb-1 leading-snug`}
                >
                  {title}
                </h4>
              )}
              {subtitle && (
                <p className="text-[#545352] text-sm font-bold mb-1">
                  {subtitle}
                </p>
              )}
              {description && (
                <p className="text-[#545352] text-xs font-semibold leading-relaxed">
                  {description}
                </p>
              )}
            </div>
          ) : IndicatorIcon ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 py-2">
              <div className="w-11 h-11 rounded-xl bg-white/90 border border-[#b1d3c6] shadow-sm flex items-center justify-center text-[#12724C] transition-transform duration-300 group-hover:scale-110">
                <IndicatorIcon className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-[#12724C] bg-white/70 px-2.5 py-0.5 rounded-full border border-white/60">
                {actionIndicator.label}
              </span>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
