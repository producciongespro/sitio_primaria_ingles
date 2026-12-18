import React from 'react';
import minibooksData from '../data/minibooks.json';
import { resolveAssetUrl } from '../utils/assetUrl';

export default function MinibooksPage() {
  const sections = minibooksData.sections || [];

  return (
    <div className="space-y-8">
      {sections.map((section, idx) => (
        <div key={idx} className="space-y-3">
          <h1 className="my-4 text-3xl font-medium text-[#D269D2]">
            {section.heading || 'Minibooks'}
          </h1>

          {section.subtitle && (
            <h2 className="text-2xl font-medium text-[#D269D2]">
              {section.subtitle}
            </h2>
          )}

          {section.intro && (
            <p className="intro text-[#545352] text-base leading-relaxed">
              {section.intro}
            </p>
          )}

          {section.link && section.image && (
            <div className="my-4">
              <a
                href={section.link}
                target="_blank"
                rel="noopener noreferrer"
                className="card-interactive inline-block rounded overflow-hidden border border-transparent"
              >
                <img
                  src={resolveAssetUrl(section.image)}
                  alt={section.alt || 'Minibooks'}
                  loading="lazy"
                  decoding="async"
                  className="card-interactive-img max-w-full h-auto rounded"
                />
              </a>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
