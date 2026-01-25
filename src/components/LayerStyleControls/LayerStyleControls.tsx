import "./LayerStyleControls.css";

type Props = {
  color: string;
  weight: number;
  opacity: number;
  onColorChange: (v: string) => void;
  onWeightChange: (v: number) => void;
  onOpacityChange: (v: number) => void;
};

export function LayerStyleControls({
  color,
  weight,
  opacity,
  onColorChange,
  onWeightChange,
  onOpacityChange,
}: Props) {
  return (
    <div className="layerStyleControls">
      <div className="layerStyleControls__title">
        Styl warstwy
      </div>

      <label className="layerStyleControls__row">
        <span>Kolor</span>
        <input
          type="color"
          value={color}
          onChange={(e) => onColorChange(e.target.value)}
        />
      </label>

      <label className="layerStyleControls__row">
        <span>Grubość: {weight}</span>
        <input
          type="range"
          min={1}
          max={12}
          value={weight}
          onChange={(e) => onWeightChange(Number(e.target.value))}
        />
      </label>

      <label className="layerStyleControls__row">
        <span>Przezroczystość: {opacity.toFixed(2)}</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={opacity}
          onChange={(e) => onOpacityChange(Number(e.target.value))}
        />
      </label>
    </div>
  );
}
