import type { PortraitSpec } from '@/types/bible';

/**
 * Retrato ilustrado vectorial parametrizado. Evita imágenes de terceros y estereotipos
 * europeos: tono de piel, cabello, barba, tocado y vestimenta salen de la ficha antropológica.
 */
export function Portrait({ spec, name, size = 168 }: { spec: PortraitSpec; name: string; size?: number }) {
  const { skinTone, hairColor, beard, headwear, robeColor, accentColor, age, gender } = spec;
  const female = gender === 'female';
  const shade = 'rgba(0,0,0,0.18)';
  const id = name.replace(/\W/g, '');

  return (
    <svg
      width={size}
      height={size * 1.12}
      viewBox="0 0 200 224"
      role="img"
      aria-label={`Retrato ilustrado de ${name}`}
      className="drop-shadow-md"
    >
      <defs>
        <radialGradient id={`bg-${id}`} cx="50%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#FBF6EC" />
          <stop offset="100%" stopColor="#E3D4B6" />
        </radialGradient>
        <clipPath id={`arch-${id}`}>
          <path d="M8 224 V92 A92 92 0 0 1 192 92 V224 Z" />
        </clipPath>
      </defs>

      <g clipPath={`url(#arch-${id})`}>
        <rect width="200" height="224" fill={`url(#bg-${id})`} />
        {/* Motivo de fondo: sol/estrellas tenues */}
        <g opacity="0.18" stroke="#C59B27" strokeWidth="1.2" fill="none">
          <circle cx="100" cy="92" r="70" />
          <circle cx="100" cy="92" r="52" />
        </g>

        {/* Cabello trasero / velo trasero */}
        {headwear === 'veil' ? (
          <path d="M52 92 C48 140 40 180 34 224 H166 C160 180 152 140 148 92 Z" fill={accentColor} opacity="0.95" />
        ) : (
          (female || headwear === 'none' || headwear === 'headband' || headwear === 'crown') && (
            <path
              d={female ? 'M60 80 C52 130 56 170 64 196 H136 C144 170 148 130 140 80 Z' : 'M64 78 C58 104 60 124 66 136 H134 C140 124 142 104 136 78 Z'}
              fill={hairColor}
            />
          )
        )}

        {/* Hombros y túnica */}
        <path d="M18 224 C24 176 60 160 100 158 C140 160 176 176 182 224 Z" fill={robeColor} />
        <path d="M18 224 C24 176 60 160 100 158 C140 160 176 176 182 224 Z" fill="none" stroke={shade} strokeWidth="2" />
        {/* Clavi / franjas decorativas */}
        <path d="M70 168 L62 224 M130 168 L138 224" stroke={accentColor} strokeWidth="7" opacity="0.9" />
        {/* Manto sobre el hombro */}
        {headwear !== 'egyptian' && <path d="M24 214 C40 176 70 166 92 168 L60 224 H24 Z" fill={accentColor} opacity="0.55" />}
        {/* Collar egipcio (usekh) */}
        {headwear === 'egyptian' && (
          <>
            <path d="M58 168 C76 196 124 196 142 168 C124 182 76 182 58 168 Z" fill={accentColor} />
            <path d="M64 170 C80 188 120 188 136 170" stroke="#2B5C8A" strokeWidth="3" fill="none" />
          </>
        )}

        {/* Cuello */}
        <path d="M86 128 H114 V164 C108 170 92 170 86 164 Z" fill={skinTone} />
        <path d="M86 150 C94 156 106 156 114 150 V164 C108 170 92 170 86 164 Z" fill={shade} />

        {/* Orejas */}
        <ellipse cx="65" cy="104" rx="6" ry="10" fill={skinTone} />
        <ellipse cx="135" cy="104" rx="6" ry="10" fill={skinTone} />

        {/* Cabeza */}
        <ellipse cx="100" cy="100" rx="35" ry="43" fill={skinTone} />

        {/* Cabello superior */}
        {headwear !== 'veil' && headwear !== 'egyptian' && (
          <path d="M64 96 C62 66 80 54 100 54 C120 54 138 66 136 96 C130 80 116 72 100 72 C84 72 70 80 64 96 Z" fill={hairColor} />
        )}

        {/* Cejas */}
        <path d="M78 90 Q86 85 94 89 M106 89 Q114 85 122 90" stroke={age === 'elder' ? hairColor : '#2A1E16'} strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* Ojos */}
        <ellipse cx="86" cy="98" rx="5" ry="3.2" fill="#FBF6EC" />
        <ellipse cx="114" cy="98" rx="5" ry="3.2" fill="#FBF6EC" />
        <circle cx="86" cy="98" r="2.4" fill="#2A1C12" />
        <circle cx="114" cy="98" r="2.4" fill="#2A1C12" />
        {headwear === 'egyptian' && (
          <path d="M80 98 H76 M120 98 H125" stroke="#1C1410" strokeWidth="1.6" strokeLinecap="round" />
        )}
        {/* Nariz */}
        <path d="M100 100 C98 110 95 116 97 119 C99 121 103 121 105 119" stroke={shade} strokeWidth="2.2" fill="none" strokeLinecap="round" />
        {/* Arrugas de anciano */}
        {age === 'elder' && (
          <g stroke={shade} strokeWidth="1.4" fill="none" strokeLinecap="round">
            <path d="M84 78 Q100 74 116 78" />
            <path d="M74 102 L70 104 M126 102 L130 104" />
          </g>
        )}

        {/* Barba */}
        {beard !== 'none' && (
          <path
            d={
              beard === 'short'
                ? 'M66 104 C66 132 82 146 100 146 C118 146 134 132 134 104 C130 120 120 126 100 126 C80 126 70 120 66 104 Z'
                : beard === 'full'
                  ? 'M65 102 C64 140 82 158 100 160 C118 158 136 140 135 102 C130 120 120 124 100 124 C80 124 70 120 65 102 Z'
                  : 'M64 100 C62 150 84 182 100 188 C116 182 138 150 136 100 C130 120 120 124 100 124 C80 124 70 120 64 100 Z'
            }
            fill={hairColor}
          />
        )}
        {/* Boca */}
        {beard === 'none' ? (
          <path d="M91 128 Q100 133 109 128" stroke="#7A3B2E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M91 129 Q100 132 109 129" stroke={shade} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        )}
        {beard !== 'none' && <path d="M84 123 Q100 117 116 123 Q100 121 84 123 Z" fill={hairColor} />}

        {/* Tocados */}
        {headwear === 'headband' && <path d="M65 84 C80 72 120 72 135 84" stroke={accentColor} strokeWidth="6" fill="none" />}
        {headwear === 'turban' && (
          <g>
            <path d="M60 88 C56 56 80 44 100 44 C120 44 144 56 140 88 C126 76 74 76 60 88 Z" fill="#EFE5CF" />
            <path d="M62 78 C80 62 120 62 138 78" stroke={accentColor} strokeWidth="5" fill="none" opacity="0.9" />
            <path d="M64 66 C84 54 116 54 136 66" stroke="#D9CCAF" strokeWidth="4" fill="none" />
          </g>
        )}
        {headwear === 'veil' && <path d="M56 100 C52 60 76 46 100 46 C124 46 148 60 144 100 C138 74 122 66 100 66 C78 66 62 74 56 100 Z" fill={accentColor} />}
        {headwear === 'priestly' && (
          <g>
            <path d="M64 84 C62 48 78 30 100 30 C122 30 138 48 136 84 C120 76 80 76 64 84 Z" fill={robeColor} stroke={shade} />
            <path d="M64 80 C80 72 120 72 136 80" stroke={accentColor} strokeWidth="6" fill="none" />
            <circle cx="100" cy="50" r="5" fill="#C59B27" />
          </g>
        )}
        {headwear === 'crown' && (
          <g>
            <path d="M66 74 L70 52 L82 66 L92 46 L100 62 L108 46 L118 66 L130 52 L134 74 C120 68 80 68 66 74 Z" fill="#D4AF37" stroke="#9C7A1C" strokeWidth="1.5" />
            <circle cx="92" cy="47" r="3" fill={accentColor} />
            <circle cx="108" cy="47" r="3" fill={accentColor} />
            <circle cx="100" cy="66" r="3.5" fill="#B85042" />
          </g>
        )}
        {headwear === 'egyptian' && (
          <g>
            <path d="M60 104 C56 60 78 50 100 50 C122 50 144 60 140 104 L150 150 H128 L132 108 C128 80 118 72 100 72 C82 72 72 80 68 108 L72 150 H50 Z" fill={hairColor} />
            <path d="M66 84 C80 74 120 74 134 84" stroke={accentColor} strokeWidth="3" fill="none" />
          </g>
        )}
      </g>
      <path d="M8 224 V92 A92 92 0 0 1 192 92 V224" fill="none" stroke="#C59B27" strokeWidth="3" />
    </svg>
  );
}
