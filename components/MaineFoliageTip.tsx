import styles from './MaineFoliage.module.css';

export interface TipPosition {
  x: number;
  y: number;
}

interface Props {
  children: React.ReactNode;
  position: TipPosition;
  title: string;
}

export default function MaineFoliageTip({ children, position, title }: Props) {
  return (
    <div
      className={styles.tip}
      style={{ left: `min(${position.x + 14}px, 100vw - 280px)`, top: position.y + 18 }}>
      <span className="font-bold">{title}</span>
      <br />
      {children}
    </div>
  );
}
