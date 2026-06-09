import React, { useState, useEffect } from 'react';
import { useSynthAudio } from '../../hooks/useSynthAudio';
import './DialogBox.css';

interface DialogBoxProps {
  text: string;
  speed?: number; // milidetik per karakter
  onComplete?: () => void;
  options?: { label: string; value: string }[];
  onSelectOption?: (value: string) => void;
}

/**
 * Komponen Kotak Dialog interaktif dengan efek mesin tik (typewriter effect) bergaya RPG NES/GBA.
 * Mendukung opsi aksi pilihan bercabang dan skip pengetikan instan dengan mengklik area dialog.
 */
export const DialogBox: React.FC<DialogBoxProps> = ({
  text,
  speed = 30,
  onComplete,
  options,
  onSelectOption
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isFinished, setIsFinished] = useState(false);
  const { playClick } = useSynthAudio();

  // Menangani rendering teks per karakter
  useEffect(() => {
    setDisplayedText('');
    setIsFinished(false);
    
    let index = 0;
    const interval = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(index));
      index++;
      if (index >= text.length) {
        clearInterval(interval);
        setIsFinished(true);
        if (onComplete) onComplete();
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  /**
   * Menangani aksi skip pengetikan dialog untuk langsung menampilkan seluruh teks secara instan.
   */
  const handleSkip = () => {
    if (!isFinished) {
      setDisplayedText(text);
      setIsFinished(true);
      if (onComplete) onComplete();
    }
  };

  /**
   * Memicu callback seleksi opsi dan memainkan audio efek suara klik kustom.
   * 
   * @param val Nilai string opsi yang dipilih.
   */
  const handleOptionClick = (val: string) => {
    playClick();
    if (onSelectOption) onSelectOption(val);
  };

  return (
    <div className="rpg-dialog" onClick={handleSkip}>
      <div className="rpg-dialog-inner">
        <p className="rpg-dialog-text">
          {displayedText}
          {!isFinished && <span className="rpg-dialog-cursor-running">█</span>}
          {isFinished && !options && <span className="rpg-dialog-cursor-blinking">▼</span>}
        </p>
        
        {isFinished && options && (
          <div className="rpg-dialog-options">
            {options.map((opt) => (
              <div
                key={opt.value}
                className="rpg-dialog-option"
                onClick={(e) => {
                  e.stopPropagation(); // Mencegah terpicunya trigger pengetikan skip dialog utama
                  handleOptionClick(opt.value);
                }}
              >
                <span className="rpg-dialog-option-bullet">▶</span>
                {opt.label}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default DialogBox;
