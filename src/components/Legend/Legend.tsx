import "./Legend.css";

type Props = {
  typeLabel: string;
  count: number;
};

export default function Legend({ typeLabel, count }: Props) {
  return (
    <div className="legend">
      <div className="legend__title">Legenda</div>
      <div>
        <b>Typ:</b> {typeLabel}
      </div>
      <div>
        <b>Liczba obiektów:</b> {count}
      </div>
    </div>
  );
}
