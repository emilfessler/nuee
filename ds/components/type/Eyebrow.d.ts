/** Sur-titre en capitales légères, format « 01 — Le studio ». */
export interface EyebrowProps {
  /** Numéro de section, ex. "01" */
  index?: string;
  children?: React.ReactNode;
  /** Point accent #6f7ae0 devant (page Contact) */
  dot?: boolean;
  tone?: 'meta' | 'body';
  style?: React.CSSProperties;
}
export declare function Eyebrow(props: EyebrowProps): JSX.Element;
/** Méta 12px graisse 300 (type de projet, source) ; accent = métrique en #6f7ae0 */
export interface MetaProps { children?: React.ReactNode; accent?: boolean; style?: React.CSSProperties; }
export declare function Meta(props: MetaProps): JSX.Element;
