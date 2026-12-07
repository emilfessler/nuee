/**
 * Bouton pilule nuée.
 * @startingPoint section="Actions" subtitle="Boutons pilule : plein, contour, verre, expert, lien" viewport="700x260"
 */
export interface ButtonProps {
  /** solid = CTA principal ; outline = secondaire ; glass = sur lavis ; expert = CTA d'en-tête « Parler à un expert » ; link = lien souligné avec flèche */
  variant?: 'solid' | 'outline' | 'glass' | 'expert' | 'link';
  /** sm = en-tête ; md = défaut ; lg = CTA de section ; block = pleine largeur (formulaires) */
  size?: 'sm' | 'md' | 'lg' | 'block';
  /** solid : survol #4a5163 au lieu de l'accent #6f7ae0 */
  softHover?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function Button(props: ButtonProps): JSX.Element;
