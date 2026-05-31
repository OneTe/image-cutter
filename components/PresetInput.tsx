import React, { useState, useEffect, useRef } from 'react';

interface PresetInputProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  presets?: number[];
}

const PresetInput: React.FC<PresetInputProps> = ({ 
  label, 
  value, 
  onChange, 
  min = 1, 
  max = 50,
  presets = [2, 3, 4, 6, 8]
}) => {
  const [textValue, setTextValue] = useState(value.toString());
  const lastEmitted = useRef(value);

  useEffect(() => {
    if (value !== lastEmitted.current) {
      setTextValue(value.toString());
      lastEmitted.current = value;
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTextValue(val);
    if (val === '') return;
    const parsed = parseInt(val);
    if (!isNaN(parsed)) {
      lastEmitted.current = parsed;
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    let parsed = parseInt(textValue);
    if (isNaN(parsed) || parsed < min) {
      parsed = min;
    } else if (parsed > max) {
      parsed = max;
    }
    setTextValue(parsed.toString());
    if (parsed !== lastEmitted.current) {
      lastEmitted.current = parsed;
      onChange(parsed);
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest px-1">{label}</label>
      
      <div className="space-y-3">
        <div className="relative group">
            <input
                type="number"
                min={min}
                max={max}
                value={textValue}
                onChange={handleChange}
                onBlur={handleBlur}
                className="w-full px-4 py-3 text-sm bg-white/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all outline-none font-bold text-gray-700 text-center shadow-sm group-hover:shadow-md"
                placeholder={min.toString()}
            />
        </div>

        <div className="flex flex-wrap gap-2">
            {presets.map(num => (
                <button
                    key={num}
                    onClick={() => {
                        lastEmitted.current = num;
                        setTextValue(num.toString());
                        onChange(num);
                    }}
                    className={`
                        min-w-[32px] h-8 flex items-center justify-center rounded-xl text-[10px] font-black transition-all duration-300 border
                        ${value === num 
                            ? 'bg-emerald-500 text-white border-emerald-400 shadow-lg shadow-emerald-100' 
                            : 'bg-white text-gray-400 border-gray-100 hover:border-emerald-200 hover:text-emerald-600 hover:shadow-sm'
                        }
                    `}
                >
                    {num}
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default PresetInput;
