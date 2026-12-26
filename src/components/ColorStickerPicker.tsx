import { Check } from 'lucide-react';
import { COLOR_STICKERS } from '../theme/colors';
import { TaskColor } from '../types';

interface ColorStickerPickerProps {
  value: TaskColor;
  onChange: (color: TaskColor) => void;
  compact?: boolean;
}

export function ColorStickerPicker({
  value,
  onChange,
  compact = false,
}: ColorStickerPickerProps) {
  return (
    <div
      className={`flex flex-wrap items-center ${compact ? 'gap-2' : 'gap-2.5'}`}
      role="radiogroup"
      aria-label="Cor da etiqueta"
    >
      {COLOR_STICKERS.map((token) => {
        const selected = value === token.id;
        return (
          <button
            key={token.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={token.label}
            title={token.label}
            onClick={() => onChange(token.id)}
            className={`${compact ? 'w-7 h-7' : 'w-8 h-8'} rounded-lg flex items-center justify-center transition-transform active:scale-95 ${
              selected
                ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#201D28] scale-105'
                : 'hover:scale-105 opacity-85 hover:opacity-100'
            }`}
            style={{
              backgroundColor: token.hex,
              ...(selected ? { '--tw-ring-color': token.hex } as React.CSSProperties : {}),
            }}
          >
            {selected && <Check className="w-4 h-4 text-white stroke-[2.8]" />}
          </button>
        );
      })}
    </div>
  );
}
