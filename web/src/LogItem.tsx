// 부모에게 받을 값의 모양
type Props = { title: string; minutes: number };

export function LogItem({ title, minutes }: Props) {
  return (
    <li>
      {title} · {minutes}분 {minutes >= 60 && <strong>집중</strong>}
    </li>
  );
}