import { getAvatarById } from './avatarData';

interface AvatarGraphicProps {
  avatarId?: string;
  size?: number;
  className?: string;
}

const SKIN_PALETTES = [
  { face: '#EAEAEA', shadow: '#C8C8C8', neck: '#D2D2D2' },
  { face: '#D4D4D4', shadow: '#B0B0B0', neck: '#BCBCBC' },
  { face: '#B6B6B6', shadow: '#909090', neck: '#9D9D9D' },
  { face: '#929292', shadow: '#6E6E6E', neck: '#7A7A7A' },
];

const HAIR_TONES = ['#151515', '#272727', '#404040', '#D9D9D9'];
const GARMENT_TONES = [
  { main: '#1C1C1C', accent: '#E4E4E4' },
  { main: '#2B2B2B', accent: '#CFCFCF' },
  { main: '#121212', accent: '#B8B8B8' },
  { main: '#383838', accent: '#F2F2F2' },
];

export function AvatarGraphic({ avatarId, size = 64, className = '' }: AvatarGraphicProps) {
  const avatar = getAvatarById(avatarId);
  const skin = SKIN_PALETTES[avatar.toneContrast % SKIN_PALETTES.length];
  const hairColor = HAIR_TONES[(avatar.hairStyle + avatar.toneContrast) % HAIR_TONES.length];
  const garment = GARMENT_TONES[avatar.outfitStyle % GARMENT_TONES.length];
  const uid = `av_${avatar.id}`;
  const isFemale = avatar.gender === 'female';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`${avatar.name} avatar`}
    >
      <defs>
        <radialGradient id={`${uid}_bg`} cx="32%" cy="24%" r="85%">
          <stop offset="0%" stopColor="#353535" />
          <stop offset="55%" stopColor="#141414" />
          <stop offset="100%" stopColor="#050505" />
        </radialGradient>
        <linearGradient id={`${uid}_rim`} x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#A5A5A5" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id={`${uid}_garment`} x1="30" y1="78" x2="90" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={garment.main} />
          <stop offset="100%" stopColor="#080808" />
        </linearGradient>
      </defs>

      {/* Studio backdrop */}
      <rect width="120" height="120" rx="22" fill={`url(#${uid}_bg)`} />
      <circle cx="60" cy="48" r="36" fill="white" fillOpacity="0.045" />

      {/* Back hair layer for female hairstyles */}
      {isFemale && avatar.hairStyle === 0 && (
        <path d="M29 48C28 65 31 82 37 86H83C89 82 92 65 91 48C91 28 77 18 60 18C43 18 29 28 29 48Z" fill={hairColor} />
      )}
      {isFemale && avatar.hairStyle === 1 && (
        <>
          <circle cx="60" cy="20" r="11" fill={hairColor} />
          <path d="M64 16C79 18 89 35 84 56C78 46 73 34 62 24Z" fill={hairColor} />
        </>
      )}
      {isFemale && avatar.hairStyle === 2 && (
        <path d="M27 46C24 68 25 90 34 98H86C95 90 96 68 93 46C92 26 78 16 60 16C42 16 28 26 27 46Z" fill={hairColor} />
      )}
      {isFemale && avatar.hairStyle === 4 && (
        <circle cx="60" cy="46" r="32" fill={hairColor} />
      )}
      {isFemale && avatar.hairStyle === 5 && (
        <>
          <circle cx="33" cy="27" r="11" fill={hairColor} />
          <circle cx="87" cy="27" r="11" fill={hairColor} />
        </>
      )}
      {isFemale && avatar.hairStyle === 6 && (
        <path d="M28 45C28 68 35 86 44 91H78C86 80 90 64 90 45C90 27 77 18 60 18C43 18 28 27 28 45Z" fill={hairColor} />
      )}
      {isFemale && avatar.hairStyle === 9 && (
        <circle cx="60" cy="18" r="12" fill={hairColor} />
      )}
      {isFemale && avatar.hairStyle === 10 && (
        <path d="M30 48C29 66 33 83 39 87H81C87 83 91 66 90 48C89 28 76 18 60 18C44 18 31 28 30 48Z" fill={hairColor} />
      )}
      {isFemale && avatar.hairStyle === 11 && (
        <path d="M29 48C29 67 32 82 37 86H83C88 82 91 67 91 48C91 28 77 18 60 18C43 18 29 28 29 48Z" fill={hairColor} />
      )}
      {isFemale && avatar.hairStyle === 12 && (
        <ellipse cx="60" cy="21" rx="13" ry="9" fill={hairColor} />
      )}
      {isFemale && avatar.hairStyle === 13 && (
        <>
          <circle cx="34" cy="48" r="14" fill={hairColor} />
          <circle cx="86" cy="48" r="14" fill={hairColor} />
          <circle cx="42" cy="30" r="14" fill={hairColor} />
          <circle cx="78" cy="30" r="14" fill={hairColor} />
          <circle cx="60" cy="25" r="15" fill={hairColor} />
        </>
      )}

      {/* Back hair for long male styles */}
      {!isFemale && avatar.hairStyle === 12 && (
        <circle cx="60" cy="20" r="9" fill={hairColor} />
      )}
      {!isFemale && avatar.hairStyle === 6 && (
        <path d="M31 44C28 60 30 76 36 82H84C90 76 92 60 89 44C88 26 75 18 60 18C45 18 32 26 31 44Z" fill={hairColor} />
      )}

      {/* Shoulders & Outfit */}
      <path
        d="M22 120C23 95 36 83 60 83C84 83 97 95 98 120H22Z"
        fill={`url(#${uid}_garment)`}
      />

      {/* Outfit details */}
      {avatar.outfitStyle === 0 && (
        // Tailored Blazer + Lapel + Shirt V
        <>
          <path d="M47 84L60 107L73 84H47Z" fill={garment.accent} fillOpacity="0.9" />
          <path d="M42 85L56 109L48 118L36 96Z" fill="#2A2A2A" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="0.8" />
          <path d="M78 85L64 109L72 118L84 96Z" fill="#2A2A2A" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="0.8" />
          <path d="M58 95L60 112L62 95Z" fill="#111111" />
        </>
      )}
      {avatar.outfitStyle === 1 && (
        // Turtleneck
        <rect x="46" y="75" width="28" height="15" rx="6" fill={garment.main} stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="0.8" />
      )}
      {avatar.outfitStyle === 2 && (
        // Trench Coat / Structured Collar
        <>
          <path d="M35 89L52 104L44 120H26L35 89Z" fill="#242424" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="0.8" />
          <path d="M85 89L68 104L76 120H94L85 89Z" fill="#242424" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="0.8" />
          <path d="M50 84L60 101L70 84Z" fill="#DFDFDF" fillOpacity="0.85" />
        </>
      )}
      {avatar.outfitStyle === 3 && (
        // Minimalist Hoodie
        <>
          <path d="M38 86C44 96 76 96 82 86" stroke="#FFFFFF" strokeOpacity="0.26" strokeWidth="1.5" />
          <line x1="53" y1="92" x2="53" y2="108" stroke={garment.accent} strokeWidth="1.4" strokeLinecap="round" />
          <line x1="67" y1="92" x2="67" y2="108" stroke={garment.accent} strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
      {(avatar.outfitStyle === 4 || avatar.outfitStyle === 5) && (
        // Mock-neck / Ribbed Knit
        <path d="M44 82C48 92 72 92 76 82" stroke={garment.accent} strokeOpacity="0.45" strokeWidth="2.5" />
      )}
      {avatar.outfitStyle === 6 && (
        // Crisp Collar Shirt
        <>
          <path d="M48 83L58 96L45 96Z" fill={garment.accent} />
          <path d="M72 83L62 96L75 96Z" fill={garment.accent} />
        </>
      )}
      {avatar.outfitStyle === 7 && (
        // Open Studio Vest
        <>
          <path d="M48 84H72V120H48V84Z" fill="#D9D9D9" fillOpacity="0.16" />
          <line x1="60" y1="90" x2="60" y2="120" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1" />
        </>
      )}

      {/* Neck */}
      <path d="M52 70H68V84C68 88 52 88 52 84V70Z" fill={skin.neck} />
      <path d="M52 71C55 75 65 75 68 71" fill={skin.shadow} fillOpacity="0.55" />

      {/* Ears */}
      <circle cx="37" cy="52" r="4.8" fill={skin.shadow} />
      <circle cx="83" cy="52" r="4.8" fill={skin.shadow} />

      {/* Hoop / Stud Earrings */}
      {(avatar.accessory === 4 || (isFemale && avatar.accessory === 1)) && (
        <>
          <circle cx="36.5" cy="57.5" r="3" stroke="#E5E5E5" strokeWidth="1.4" fill="none" />
          <circle cx="83.5" cy="57.5" r="3" stroke="#E5E5E5" strokeWidth="1.4" fill="none" />
        </>
      )}

      {/* Head / Face contour */}
      <path
        d={
          isFemale
            ? 'M38 47C38 32 47 24 60 24C73 24 82 32 82 47C82 62 72 74 60 74C48 74 38 62 38 47Z'
            : 'M37 46C37 31 46 23 60 23C74 23 83 31 83 46C83 61 74 75 60 75C46 75 37 61 37 46Z'
        }
        fill={skin.face}
      />

      {/* Subtle facial jawline shading */}
      <path
        d="M42 62C47 69 53 72 60 72C67 72 73 69 78 62"
        stroke={skin.shadow}
        strokeOpacity="0.4"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Subtle stubble / beard variation on selected male avatars */}
      {!isFemale && (avatar.hairStyle % 3 === 1 || avatar.hairStyle === 12) && (
        <path
          d="M40 56C41 67 49 74 60 74C71 74 79 67 80 56C76 62 69 65 60 65C51 65 44 62 40 56Z"
          fill="#222222"
          fillOpacity="0.22"
        />
      )}

      {/* Nose */}
      <path
        d="M60 47L58 55L62 56"
        stroke={skin.shadow}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Eyebrows */}
      {avatar.expression === 2 || avatar.expression === 5 ? (
        <>
          <path d="M45 41Q50 38.5 55 40.5" stroke="#181818" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M65 39.5Q70 37 75 39.5" stroke="#181818" strokeWidth="2.1" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M45 40.5Q50 38.5 55 40.5" stroke="#181818" strokeWidth="2" strokeLinecap="round" />
          <path d="M65 40.5Q70 38.5 75 40.5" stroke="#181818" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {/* Eyes */}
      {avatar.expression === 4 ? (
        <>
          <path d="M46 47Q50 43.5 54 47" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M66 47Q70 43.5 74 47" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" />
        </>
      ) : avatar.expression === 6 ? (
        <>
          <circle cx="50" cy="47" r="2.3" fill="#111111" />
          <path d="M66 47Q70 44.5 74 47" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="50" cy="47" r="2.4" fill="#111111" />
          <circle cx="70" cy="47" r="2.4" fill="#111111" />
          <circle cx="50.8" cy="46.2" r="0.7" fill="#FFFFFF" />
          <circle cx="70.8" cy="46.2" r="0.7" fill="#FFFFFF" />
        </>
      )}

      {/* Mouth / Expression */}
      {avatar.expression === 0 && (
        <path d="M53 62Q60 67 67 62" stroke="#181818" strokeWidth="2" strokeLinecap="round" />
      )}
      {avatar.expression === 1 && (
        <path d="M54 62.5Q60 65 66 62.5" stroke="#181818" strokeWidth="1.8" strokeLinecap="round" />
      )}
      {avatar.expression === 2 && (
        <path d="M54 63Q62 65 68 60.5" stroke="#181818" strokeWidth="2" strokeLinecap="round" />
      )}
      {avatar.expression === 3 && (
        <line x1="55" y1="62.5" x2="65" y2="62.5" stroke="#181818" strokeWidth="1.9" strokeLinecap="round" />
      )}
      {avatar.expression === 4 && (
        <path d="M52 61Q60 68 68 61Z" fill="#FFFFFF" stroke="#181818" strokeWidth="1.6" strokeLinejoin="round" />
      )}
      {avatar.expression === 5 && (
        <path d="M55 62Q60 65.5 66 61.5" stroke="#181818" strokeWidth="1.9" strokeLinecap="round" />
      )}
      {avatar.expression === 6 && (
        <path d="M53 62.5Q60 66.5 67 61.5" stroke="#181818" strokeWidth="2" strokeLinecap="round" />
      )}

      {/* Front Hair Layer */}
      {isFemale ? (
        <>
          {avatar.hairStyle === 0 && (
            <path d="M36 44C36 28 47 20 60 20C74 20 84 29 84 44C78 33 67 29 53 31C44 33 39 38 36 44Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 1 && (
            <path d="M37 42C38 26 48 21 60 21C72 21 82 26 83 42C77 33 69 29 60 29C51 29 43 33 37 42Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 2 && (
            <path d="M36 45C36 28 46 20 60 20C74 20 84 28 84 45C77 35 68 30 60 32C50 30 41 36 36 45Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 3 && (
            <path d="M36 43C36 27 48 19 61 19C73 19 83 27 83 40C77 32 69 29 61 31C52 33 44 31 36 43Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 4 && (
            <path d="M37 41C40 28 49 23 60 23C71 23 80 28 83 41C76 34 69 32 60 32C51 32 44 34 37 41Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 5 && (
            <path d="M37 43C38 28 48 21 60 21C72 21 82 28 83 43C74 34 66 32 60 34C54 32 46 34 37 43Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 6 && (
            <path d="M37 44C38 27 48 20 61 20C73 20 83 28 83 42C73 32 57 29 37 44Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 7 && (
            <>
              <path d="M37 40C38 25 48 19 60 19C72 19 82 25 83 40C75 32 67 29 60 29C53 29 45 32 37 40Z" fill={hairColor} />
              <path d="M40 27Q60 20 80 27" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="2.5" strokeLinecap="round" />
            </>
          )}
          {avatar.hairStyle === 8 && (
            <path d="M37 42C37 27 48 21 60 21C72 21 83 27 83 42C76 32 68 28 60 28C52 28 44 32 37 42Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 9 && (
            <path d="M37 43C38 27 48 21 60 21C72 21 82 27 83 43C76 34 69 31 62 32C52 33 44 35 37 43Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 10 && (
            <path d="M37 44C38 27 48 20 60 20C72 20 82 27 83 44C75 33 65 30 56 32C47 34 41 37 37 44Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 11 && (
            <path d="M36 41C37 25 47 19 60 19C73 19 83 25 84 41L78 36H42L36 41Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 12 && (
            <path d="M37 42C38 26 48 21 60 21C72 21 82 26 83 42C75 32 67 28 60 28C53 28 45 32 37 42Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 13 && (
            <path d="M37 41C40 27 49 22 60 22C71 22 80 27 83 41C74 34 66 31 60 32C54 31 46 34 37 41Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 14 && (
            <path d="M37 43C37 26 47 18 62 18C74 18 82 26 83 39C74 29 55 26 37 43Z" fill={hairColor} />
          )}
        </>
      ) : (
        <>
          {avatar.hairStyle === 0 && (
            <path d="M37 42C36 25 47 18 60 18C73 18 84 25 83 42C78 31 69 29 60 29C51 29 42 31 37 42Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 1 && (
            <path d="M38 39C39 26 48 21 60 21C72 21 81 26 82 39C74 30 67 28 60 28C53 28 46 30 38 39Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 2 && (
            <path d="M36 44C36 26 46 19 60 19C74 19 84 26 84 44C76 34 68 30 60 35C52 30 44 34 36 44Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 3 && (
            <path d="M36 39C35 23 45 16 60 16C75 16 85 23 84 39C78 30 68 27 60 27C52 27 42 30 36 39Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 4 && (
            <path d="M37 40C37 22 49 14 64 16C76 17 83 25 83 40C77 29 66 26 53 28C44 30 40 34 37 40Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 5 && (
            <path d="M37 42C37 25 48 19 60 19C73 19 83 26 83 41C76 31 64 28 50 30C42 32 39 36 37 42Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 6 && (
            <path d="M37 41C38 25 48 19 60 19C72 19 82 25 83 41C75 31 67 28 60 28C53 28 45 31 37 41Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 7 && (
            <path d="M36 43C36 25 46 17 60 17C74 17 84 25 84 43C77 32 70 34 62 29C53 33 44 31 36 43Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 8 && (
            <path d="M37 40C38 23 47 17 60 17C73 17 82 23 83 40C76 28 68 25 60 25C52 25 44 28 37 40Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 9 && (
            <path d="M38 38C40 26 49 22 60 22C71 22 80 26 82 38C74 30 67 28 60 28C53 28 46 30 38 38Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 10 && (
            <path d="M37 41C38 25 48 19 60 19C72 19 82 25 83 41C75 31 66 28 57 30C47 32 41 35 37 41Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 11 && (
            <path d="M37 42C37 25 48 19 62 19C74 19 83 26 83 39C72 30 53 29 37 42Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 12 && (
            <path d="M37 42C38 26 48 20 60 20C72 20 82 26 83 42C76 31 68 28 60 28C52 28 44 31 37 42Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 13 && (
            <path d="M35 40C34 21 45 14 60 14C75 14 86 21 85 40C77 30 68 27 60 27C52 27 43 30 35 40Z" fill={hairColor} />
          )}
          {avatar.hairStyle === 14 && (
            <path d="M37 40C38 23 47 15 61 15C74 15 83 23 83 40C75 28 65 25 54 27C44 29 40 34 37 40Z" fill={hairColor} />
          )}
        </>
      )}

      {/* Accessories */}
      {/* Round Chrome Glasses */}
      {avatar.accessory === 2 && (
        <g stroke="#E5E5E5" strokeWidth="1.7" fill="rgba(255,255,255,0.06)">
          <circle cx="50" cy="47" r="6.2" />
          <circle cx="70" cy="47" r="6.2" />
          <line x1="56.2" y1="47" x2="63.8" y2="47" />
        </g>
      )}
      {/* Rectangular Chrome Glasses */}
      {avatar.accessory === 8 && (
        <g stroke="#D9D9D9" strokeWidth="1.7" fill="rgba(255,255,255,0.07)">
          <rect x="43" y="42.5" width="13.5" height="9" rx="2.5" />
          <rect x="63.5" y="42.5" width="13.5" height="9" rx="2.5" />
          <line x1="56.5" y1="46.5" x2="63.5" y2="46.5" />
        </g>
      )}
      {/* Dark Sunglasses */}
      {avatar.accessory === 7 && (
        <g>
          <rect x="42.5" y="42" width="14.5" height="9.5" rx="3" fill="#0B0B0B" stroke="#E0E0E0" strokeWidth="1.3" />
          <rect x="63" y="42" width="14.5" height="9.5" rx="3" fill="#0B0B0B" stroke="#E0E0E0" strokeWidth="1.3" />
          <line x1="57" y1="46" x2="63" y2="46" stroke="#E0E0E0" strokeWidth="1.5" />
          <line x1="45" y1="44.5" x2="49" y2="48.5" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.2" />
          <line x1="65.5" y1="44.5" x2="69.5" y2="48.5" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.2" />
        </g>
      )}
      {/* Studio Headphones */}
      {avatar.accessory === 5 && (
        <g>
          <path d="M34 49C34 29 45 19 60 19C75 19 86 29 86 49" stroke="#D9D9D9" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <rect x="30.5" y="42" width="6.5" height="16" rx="3.2" fill="#202020" stroke="#E5E5E5" strokeWidth="1.2" />
          <rect x="83" y="42" width="6.5" height="16" rx="3.2" fill="#202020" stroke="#E5E5E5" strokeWidth="1.2" />
        </g>
      )}
      {/* Minimalist Beret */}
      {avatar.accessory === 9 && (
        <path
          d="M34 31C37 18 52 14 68 16C80 18 87 24 85 32C70 28 48 28 34 31Z"
          fill="#222222"
          stroke="#FFFFFF"
          strokeOpacity="0.28"
          strokeWidth="1.1"
        />
      )}
      {/* Minimalist Beanie */}
      {avatar.accessory === 10 && (
        <g>
          <path
            d="M36 35C38 20 48 15 60 15C72 15 82 20 84 35H36Z"
            fill="#232323"
            stroke="#FFFFFF"
            strokeOpacity="0.25"
            strokeWidth="1"
          />
          <rect x="35" y="31" width="50" height="7" rx="3.5" fill="#181818" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1" />
        </g>
      )}

      {/* Chrome border reflection */}
      <rect
        x="0.75"
        y="0.75"
        width="118.5"
        height="118.5"
        rx="21.25"
        stroke={`url(#${uid}_rim)`}
        strokeWidth="1.5"
      />
    </svg>
  );
}
