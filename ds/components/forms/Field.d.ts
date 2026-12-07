/**
 * Champ de formulaire avec libellé visible au-dessus.
 * @startingPoint section="Formulaires" subtitle="Champ texte / zone de message, focus accent" viewport="700x360"
 */
export interface FieldProps {
  label: string;
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: any) => void;
  invalid?: boolean;
  name?: string;
}
export declare function Field(props: FieldProps): JSX.Element;
