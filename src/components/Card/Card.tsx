import React from 'react';
import './Card.css';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  headerRight?: React.ReactNode;
  innerBorder?: boolean;
  shadow?: boolean;
}

/**
 * Komponen Card Dialog Box ala game RPG petualangan retro 32-bit.
 * Mendukung double frame border NES, slot bar header kustom, dan offset block shadow.
 */
export const Card: React.FC<CardProps> = ({
  children,
  title,
  headerRight,
  innerBorder = true,
  shadow = true,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`rpg-card ${shadow ? 'rpg-card-shadow' : ''} ${className}`}
      {...props}
    >
      {innerBorder && <div className="rpg-card-inner-frame"></div>}
      
      {title && (
        <div className="rpg-card-header">
          <h3 className="rpg-card-title">{title}</h3>
          {headerRight && <div className="rpg-card-header-right">{headerRight}</div>}
        </div>
      )}
      
      <div className="rpg-card-body">{children}</div>
    </div>
  );
};
export default Card;
