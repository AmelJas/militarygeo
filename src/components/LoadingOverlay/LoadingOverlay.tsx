import "./LoadingOverlay.css";

type Props = {
  text: string;
};

export default function LoadingOverlay({ text }: Props) {
  return (
    <div className="loadingOverlay">
      <div className="loadingOverlay__text">{text}</div>
    </div>
  );
}
