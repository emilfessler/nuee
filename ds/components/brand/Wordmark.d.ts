/** Logotype « nuée ». iridescent = dégradé irisé animé (en-tête uniquement). */
export interface WordmarkProps {
  variant?: 'iridescent' | 'dark' | 'white';
  /** Hauteur en px ou CSS. Défaut 22 (en-tête), 34 (pied de page). */
  height?: number | string;
  onClick?: () => void;
  style?: React.CSSProperties;
}
export declare function Wordmark(props: WordmarkProps): JSX.Element;
