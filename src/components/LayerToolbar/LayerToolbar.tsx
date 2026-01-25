import "./LayerToolbar.css";

type Props<T extends string> = {
  title: string;
  types: T[];
  labels: Record<T, string>;
  selected: T;
  onSelect: (t: T) => void;
  extraButton?: React.ReactNode; // na później: "Pokaż wszystkie"
};

export default function LayerToolbar<T extends string>({
  title,
  types,
  labels,
  selected,
  onSelect,
  extraButton,
}: Props<T>) {
  return (
    <div className="layerToolbar">
      <div className="layerToolbar__title">{title}</div>

      <div className="layerToolbar__buttons">
        {types.map((t) => (
          <button
            key={t}
            type="button"
            className={
              t === selected
                ? "layerToolbar__btn layerToolbar__btn--active"
                : "layerToolbar__btn"
            }
            onClick={() => onSelect(t)}
          >
            {labels[t]}
          </button>
        ))}

        {extraButton}
      </div>
    </div>
  );
}
