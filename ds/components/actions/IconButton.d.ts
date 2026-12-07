/** Pastille ronde réseau social (en-tête : 30px clair ; pied de page : 38px sombre). */
export interface IconButtonProps {
  icon?: 'instagram' | 'linkedin' | 'tiktok';
  tone?: 'light' | 'dark';
  href?: string;
  label?: string;
}
export declare function IconButton(props: IconButtonProps): JSX.Element;
