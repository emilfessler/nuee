/** Chiffre clé sous filet : valeur 600 tabular, texte 14px, source en méta. */
export interface StatProps {
  value: string;
  /** Sous-titre 17px/500 optionnel ("plus rentables") */
  title?: string;
  children?: React.ReactNode;
  source?: string;
}
export declare function Stat(props: StatProps): JSX.Element;
/** Panneau : verre clair (défaut) ou blanc avec ombre douce (solid, formulaires). */
export interface GlassPanelProps { children?: React.ReactNode; radius?: number; padding?: string | number; solid?: boolean; style?: React.CSSProperties; }
export declare function GlassPanel(props: GlassPanelProps): JSX.Element;
