/**
 * Carte projet : média rayon 22 à ratio variable, filet, numéro + client + type, description + métrique accent.
 * @startingPoint section="Contenu" subtitle="Carte projet de la grille Réalisations" viewport="700x520"
 */
export interface ProjectCardProps {
  num?: string;
  client: string;
  kind?: string;
  desc?: string;
  metric?: string;
  /** "16 / 9" | "9 / 13" … */
  ratio?: string;
  img?: string;
  tint?: string;
  /** Initiale en filigrane si pas d'image */
  initial?: string;
  /** Légende basse gauche du média, ex. "still 9:16" */
  slot?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}
export declare function ProjectCard(props: ProjectCardProps): JSX.Element;
/** Carte Services haute : teinte pastel, titre centré, visuel (verre 3D) qui se floute au survol pour révéler le texte. */
export interface ServiceCardProps {
  index?: string;
  title: string;
  text?: string;
  /** Mots-clés séparés par « · » */
  tags?: string;
  tint?: 'play' | 'social' | 'chat' | string;
  /** Visuel plein cadre, ex. <glass-obj shape="play"> */
  visual?: React.ReactNode;
  /** Forcer l'état révélé (écrans tactiles) */
  revealed?: boolean;
}
export declare function ServiceCard(props: ServiceCardProps): JSX.Element;
