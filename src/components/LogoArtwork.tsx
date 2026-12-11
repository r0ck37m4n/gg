import React from 'react';

interface LogoArtworkProps {
  svgId: string;
  primaryColor?: string;
  accentColor?: string;
  surface?: 'light' | 'dark';
  className?: string;
}

export function getLogoSvgMarkup(
  svgId: string,
  primaryColor = '#171717',
  accentColor = '#FA6D45'
): string {
  const inner = getInnerPaths(svgId, primaryColor, accentColor);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" fill="none">${inner}</svg>`;
}

function getInnerPaths(svgId: string, fg: string, accent: string): string {
  switch (svgId) {
    case 'kinetik':
      return `
        <path d="M76 34H96V126H76V34Z" fill="${fg}"/>
        <path d="M104 80L148 34H172L124 82L174 126H148L104 84V80Z" fill="${fg}"/>
        <rect x="76" y="34" width="20" height="14" fill="${accent}"/>
      `;
    case 'monolith':
      return `
        <rect x="68" y="32" width="24" height="96" fill="${fg}"/>
        <rect x="108" y="48" width="24" height="80" fill="${fg}"/>
        <rect x="148" y="32" width="24" height="96" fill="${fg}"/>
        <rect x="108" y="32" width="24" height="8" fill="${accent}"/>
      `;
    case 'vespera':
      return `
        <circle cx="120" cy="80" r="46" stroke="${fg}" stroke-width="3.5"/>
        <circle cx="120" cy="80" r="34" stroke="${fg}" stroke-width="1.2" stroke-dasharray="4 4"/>
        <path d="M120 42C132 58 132 102 120 118C108 102 108 58 120 42Z" stroke="${fg}" stroke-width="2.5"/>
        <path d="M84 80H156" stroke="${fg}" stroke-width="2"/>
        <circle cx="120" cy="80" r="5" fill="${accent}"/>
      `;
    case 'aurelia':
      return `
        <path d="M78 122L108 38H124L154 122H138L116 58L94 122H78Z" fill="${fg}"/>
        <path d="M106 38L134 122H148L168 38H152L139 98L120 38H106Z" fill="${fg}" fill-opacity="0.82"/>
        <rect x="98" y="92" width="32" height="5" fill="${accent}"/>
      `;
    case 'solstice':
      return `
        <circle cx="104" cy="80" r="34" stroke="${fg}" stroke-width="6"/>
        <circle cx="136" cy="80" r="34" stroke="${fg}" stroke-width="6"/>
        <circle cx="120" cy="80" r="8" fill="${accent}"/>
      `;
    case 'kanso':
      return `
        <path d="M44 96V62H52V78L68 62H78L61 79L79 96H68L52 80V96H44Z" fill="${fg}"/>
        <path d="M86 96L99 62H107L120 96H112L109 88H97L94 96H86ZM99 82H107L103 70L99 82Z" fill="${fg}"/>
        <path d="M128 96V62H136L154 84V62H162V96H154L136 74V96H128Z" fill="${fg}"/>
        <circle cx="182" cy="79" r="15" stroke="${fg}" stroke-width="6.5"/>
        <rect x="193" y="62" width="6" height="6" fill="${accent}"/>
      `;
    case 'vertex':
      return `
        <polygon points="120,30 164,55 120,80 76,55" fill="${fg}"/>
        <polygon points="76,63 116,86 116,132 76,109" fill="${fg}" fill-opacity="0.72"/>
        <polygon points="164,63 124,86 124,132 164,109" fill="${accent}"/>
      `;
    case 'meridian':
      return `
        <path d="M68 120V40H86L120 82L154 40H172V120H154V66L120 106L86 66V120H68Z" fill="${fg}"/>
        <rect x="68" y="124" width="104" height="4" fill="${accent}"/>
      `;
    case 'northstar':
      return `
        <path d="M120 26L132 68L174 80L132 92L120 134L108 92L66 80L108 68L120 26Z" fill="${fg}"/>
        <circle cx="120" cy="80" r="8" fill="${accent}"/>
      `;
    case 'nove':
      return `
        <rect x="76" y="34" width="22" height="92" fill="${fg}"/>
        <rect x="142" y="34" width="22" height="92" fill="${fg}"/>
        <path d="M98 34L142 98V126L98 62V34Z" fill="${fg}"/>
        <circle cx="153" cy="45" r="5" fill="${accent}"/>
      `;
    case 'roastkiln':
      return `
        <circle cx="120" cy="80" r="44" stroke="${fg}" stroke-width="4"/>
        <path d="M104 94C104 78 120 74 120 56C132 68 136 80 136 94" stroke="${fg}" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M92 104H148" stroke="${fg}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="120" cy="44" r="3.5" fill="${accent}"/>
      `;
    case 'helix':
      return `
        <path d="M84 36C136 46 104 114 156 124" stroke="${fg}" stroke-width="7" stroke-linecap="round"/>
        <path d="M156 36C104 46 136 114 84 124" stroke="${fg}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="120" cy="80" r="6" fill="${accent}"/>
      `;
    default:
      return `
        <rect x="82" y="42" width="76" height="76" stroke="${fg}" stroke-width="6"/>
        <circle cx="120" cy="80" r="14" fill="${accent}"/>
      `;
  }
}

export const LogoArtwork: React.FC<LogoArtworkProps> = ({
  svgId,
  primaryColor,
  accentColor = '#FA6D45',
  surface = 'light',
  className = 'w-full h-full',
}) => {
  const fg = surface === 'dark' ? '#F5F5F4' : primaryColor || '#171717';
  const markup = getInnerPaths(svgId, fg, accentColor);

  return (
    <svg
      viewBox="0 0 240 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
};
