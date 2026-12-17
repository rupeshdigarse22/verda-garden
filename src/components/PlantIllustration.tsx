import { Plant } from '../types/garden';

interface PlantIllustrationProps {
  kind: Plant['illustrationKind'];
  size?: number;
  className?: string;
}

export function PlantIllustration({ kind, size = 56, className }: PlantIllustrationProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="29" fill="#EEF4EE" stroke="#CFE0D1" strokeWidth="1.5" />
      {renderBotanicalShape(kind)}
    </svg>
  );
}

function renderBotanicalShape(kind: Plant['illustrationKind']) {
  switch (kind) {
    case 'tomato':
      return (
        <g>
          <path d="M32 14V22" stroke="#2D6A4F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M32 20C27 17 24 18 22 21" stroke="#2D6A4F" strokeWidth="2" strokeLinecap="round" />
          <path d="M32 20C37 17 40 18 42 21" stroke="#2D6A4F" strokeWidth="2" strokeLinecap="round" />
          <circle cx="25" cy="34" r="9" fill="#D44D36" />
          <circle cx="39" cy="37" r="10" fill="#C23E29" />
          <circle cx="36" cy="33" r="2.2" fill="#F29F8B" opacity="0.7" />
          <circle cx="22" cy="30" r="1.8" fill="#F29F8B" opacity="0.7" />
        </g>
      );
    case 'basil':
      return (
        <g>
          <path d="M32 49V23" stroke="#24573D" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M32 39C21 37 16 28 20 22C26 22 32 29 32 39Z" fill="#3C8D5C" />
          <path d="M32 39C43 37 48 28 44 22C38 22 32 29 32 39Z" fill="#2D754A" />
          <path d="M32 27C27 19 28 13 32 11C36 13 37 19 32 27Z" fill="#4BA36E" />
        </g>
      );
    case 'kale':
      return (
        <g>
          <path d="M32 50V22" stroke="#1E4D3B" strokeWidth="2.6" strokeLinecap="round" />
          <path
            d="M32 16C24 18 19 26 22 36C25 43 32 44 32 44C32 44 39 43 42 36C45 26 40 18 32 16Z"
            fill="#245E4C"
          />
          <path d="M23 30C27 29 30 30 32 32C34 30 37 29 41 30" stroke="#97C9B4" strokeWidth="1.4" />
          <path d="M24 24C27 23 30 24 32 26C34 24 37 23 40 24" stroke="#97C9B4" strokeWidth="1.4" />
        </g>
      );
    case 'pea':
      return (
        <g>
          <path d="M22 48C21 31 28 19 42 15" stroke="#3E8248" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M27 25C35 23 43 29 42 40C33 41 26 35 27 25Z"
            fill="#56A05B"
            stroke="#2E6837"
            strokeWidth="1.4"
          />
          <circle cx="32" cy="30" r="2.4" fill="#B5E09C" />
          <circle cx="36" cy="34" r="2.4" fill="#B5E09C" />
        </g>
      );
    case 'strawberry':
      return (
        <g>
          <path
            d="M32 22C24 22 19 28 21 37C23 44 29 49 32 49C35 49 41 44 43 37C45 28 40 22 32 22Z"
            fill="#D43B4C"
          />
          <path d="M24 23L32 17L40 23L35 25L32 21L29 25L24 23Z" fill="#2F7546" />
          <circle cx="28" cy="31" r="1.1" fill="#FBE3A6" />
          <circle cx="36" cy="31" r="1.1" fill="#FBE3A6" />
          <circle cx="32" cy="36" r="1.1" fill="#FBE3A6" />
          <circle cx="28" cy="40" r="1.1" fill="#FBE3A6" />
          <circle cx="36" cy="40" r="1.1" fill="#FBE3A6" />
        </g>
      );
    case 'marigold':
      return (
        <g>
          <path d="M32 50V36" stroke="#2D6A4F" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="27" r="11" fill="#E98A1B" />
          <circle cx="32" cy="27" r="7.5" fill="#F4AE2C" />
          <circle cx="32" cy="27" r="3.6" fill="#A9520B" />
        </g>
      );
    case 'rosemary':
      return (
        <g>
          <path d="M32 50V16" stroke="#4D6853" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M32 42L21 35M32 42L43 35M32 34L20 26M32 34L44 26M32 26L23 19M32 26L41 19" stroke="#3F7A5E" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'zucchini':
      return (
        <g>
          <path
            d="M21 43C23 32 32 22 43 19C46 21 45 26 42 31C37 39 29 45 23 46C21 46 20 44 21 43Z"
            fill="#2E7442"
          />
          <path d="M41 19L45 15" stroke="#5A7D3A" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M27 38L37 26" stroke="#66B06E" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
        </g>
      );
    case 'carrot':
      return (
        <g>
          <path d="M32 22C28 16 24 14 21 16M32 22C32 15 32 12 32 12M32 22C36 16 40 14 43 16" stroke="#387D52" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M24 23H40L33.5 49C33 50.5 31 50.5 30.5 49L24 23Z" fill="#DE6D26" />
          <path d="M28 30H33M30 37H35" stroke="#B64E13" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'lavender':
      return (
        <g>
          <path d="M32 50V22" stroke="#4D7557" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="32" cy="18" rx="4" ry="5" fill="#7D68B8" />
          <ellipse cx="29" cy="24" rx="3.5" ry="4" fill="#6D58A8" />
          <ellipse cx="35" cy="24" rx="3.5" ry="4" fill="#8C79C7" />
          <ellipse cx="29" cy="30" rx="3" ry="3.5" fill="#6D58A8" />
          <ellipse cx="35" cy="30" rx="3" ry="3.5" fill="#7D68B8" />
        </g>
      );
    case 'pepper':
      return (
        <g>
          <path d="M32 15V21" stroke="#2D6A4F" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M22 25C22 21 27 20 32 21C37 20 42 21 42 25C43 34 40 46 32 47C24 46 21 34 22 25Z"
            fill="#D44D27"
          />
          <path d="M27 25C26 32 27 40 30 43" stroke="#EE8969" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        </g>
      );
    case 'radish':
      return (
        <g>
          <path d="M32 22C28 16 24 14 22 17M32 22C36 16 40 14 42 17" stroke="#367C50" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="32" cy="33" r="10" fill="#C43D56" />
          <path d="M25 39C28 43 36 43 39 39C36 45 28 45 25 39Z" fill="#F8F3EC" />
          <path d="M32 43V50" stroke="#D5C8B8" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 'mint':
      return (
        <g>
          <path d="M32 49V20" stroke="#236443" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M32 36C22 35 19 28 22 23C27 23 32 29 32 36Z" fill="#3B9365" />
          <path d="M32 36C42 35 45 28 42 23C37 23 32 29 32 36Z" fill="#2B7A50" />
          <path d="M32 25C26 21 25 15 32 13C39 15 38 21 32 25Z" fill="#4BA876" />
        </g>
      );
    case 'blueberry':
      return (
        <g>
          <path d="M32 20V32M32 26L23 21M32 26L41 21" stroke="#3A6B4C" strokeWidth="2" strokeLinecap="round" />
          <circle cx="25" cy="36" r="7" fill="#365899" />
          <circle cx="38" cy="38" r="7.5" fill="#2B4880" />
          <circle cx="32" cy="30" r="6.5" fill="#496EB3" />
        </g>
      );
    case 'nasturtium':
      return (
        <g>
          <circle cx="38" cy="38" r="9" fill="#3B824F" />
          <circle cx="27" cy="28" r="10" fill="#E3622B" />
          <circle cx="27" cy="28" r="4" fill="#F6B83B" />
        </g>
      );
    case 'garlic':
      return (
        <g>
          <path d="M32 13V23" stroke="#538050" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M32 21C24 25 20 33 21 41C23 46 41 46 43 41C44 33 40 25 32 21Z"
            fill="#EFE7DB"
            stroke="#BAA997"
            strokeWidth="1.5"
          />
          <path d="M32 22V45M26 28C25 34 26 41 28 45M38 28C39 34 38 41 36 45" stroke="#CFC0B0" strokeWidth="1.2" />
        </g>
      );
    case 'spinach':
      return (
        <g>
          <path d="M32 49V30" stroke="#236443" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="25" cy="31" rx="7" ry="10" transform="rotate(-18 25 31)" fill="#2F7A4D" />
          <ellipse cx="39" cy="31" rx="7" ry="10" transform="rotate(18 39 31)" fill="#25663F" />
          <ellipse cx="32" cy="25" rx="6.5" ry="10" fill="#3B8F5D" />
        </g>
      );
    case 'sunflower':
      return (
        <g>
          <path d="M32 51V35" stroke="#2F6E49" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="25" r="13" fill="#EBB022" />
          <circle cx="32" cy="25" r="6.5" fill="#5D3B22" />
        </g>
      );
  }
}

export function SymptomLeafPreview({
  palette,
}: {
  palette: 'yellow-spots' | 'white-powder' | 'curled-sticky' | 'crispy-tips';
}) {
  return (
    <svg width="100%" height="120" viewBox="0 0 220 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="220" height="120" rx="12" fill="#ECEAE0" />
      <path d="M40 94C64 60 112 36 168 30C156 76 112 104 40 94Z" fill="#4E8D58" />
      <path d="M42 92C92 66 132 46 166 31" stroke="#2D5A37" strokeWidth="2.2" strokeLinecap="round" />
      {palette === 'yellow-spots' && (
        <g>
          <ellipse cx="94" cy="70" rx="16" ry="10" fill="#DFB645" opacity="0.85" />
          <circle cx="92" cy="70" r="4.5" fill="#6F4B2B" />
          <ellipse cx="126" cy="54" rx="13" ry="8" fill="#DFB645" opacity="0.82" />
          <circle cx="127" cy="54" r="3.5" fill="#6F4B2B" />
        </g>
      )}
      {palette === 'white-powder' && (
        <g opacity="0.88">
          <ellipse cx="102" cy="64" rx="22" ry="11" fill="#F8F8F6" />
          <ellipse cx="134" cy="52" rx="14" ry="8" fill="#F3F5F2" />
          <circle cx="80" cy="76" r="7" fill="#F8F8F6" />
        </g>
      )}
      {palette === 'curled-sticky' && (
        <g>
          <path d="M138 38C152 34 162 42 154 54C144 52 138 45 138 38Z" fill="#82B86A" />
          <circle cx="148" cy="44" r="2" fill="#2A3E24" />
          <circle cx="143" cy="48" r="1.8" fill="#2A3E24" />
          <circle cx="122" cy="58" r="2.2" fill="#D4F0A8" opacity="0.9" />
        </g>
      )}
      {palette === 'crispy-tips' && (
        <g>
          <path d="M148 33C157 31 164 30 168 30C165 44 159 54 151 62C146 53 145 42 148 33Z" fill="#9E6235" />
          <path d="M134 74C142 68 148 62 151 62C143 74 132 82 119 87C123 81 128 77 134 74Z" fill="#B57541" />
        </g>
      )}
    </svg>
  );
}
