import { syntaxes, type Syntax } from '../../../server/src/lib/syntax';
import { useMessages } from '../i18n';

interface Props {
  value: Syntax;
  onChange: (value: Syntax) => void;
  disabled?: boolean;
  detected?: Syntax;
}

export default function SyntaxSelect({ value, onChange, disabled, detected }: Props) {
  const t = useMessages();
  const label = detected === 'plain' ? t.plain :
    detected && detected !== 'auto' ? syntaxes[detected].label : '';
  return (
    <select className="syntax-select" aria-label={t.syntax} value={value} disabled={disabled}
      onChange={event => onChange(event.target.value as Syntax)}>
      <option value="auto">{label ? t.autoShort + ' · ' + label : t.auto}</option>
      <option value="plain">{t.plain}</option>
      {Object.entries(syntaxes).map(([id, item]) => (
        <option key={id} value={id}>{item.label}</option>
      ))}
    </select>
  );
}
