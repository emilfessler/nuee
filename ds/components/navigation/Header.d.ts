/**
 * En-tête pilule en verre clair : logo irisé, navigation à pastille glissante, réseaux, CTA expert.
 * @startingPoint section="Navigation" subtitle="En-tête pilule flottant du site" viewport="1280x120"
 */
export interface HeaderProps {
  items?: { id: string; label: string }[];
  active?: string;
  onNavigate?: (id: string) => void;
  ctaLabel?: string;
  onCta?: () => void;
  /** position fixed, top 14px (site réel) */
  fixed?: boolean;
  social?: boolean;
}
export declare function Header(props: HeaderProps): JSX.Element;
/** Filtres pilule de la page Réalisations — actif en encre plein. */
export interface FilterChipsProps { options?: string[]; value?: string; onChange?: (v: string) => void; }
export declare function FilterChips(props: FilterChipsProps): JSX.Element;
