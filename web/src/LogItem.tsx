import { useState } from "react";

type Props = {
  title: string;
  minutes: number;
  onRemove: () => void;
  onEdit: (title: string) => void; // 새 제목을 받는 함수
};

export function LogItem({ title, minutes, onRemove, onEdit }: Props) {
  const [editing, setEditing] = useState(false); // 지금 수정 중인가?
  const [draft, setDraft] = useState(title);     // 고치고 있는 제목

  function save() {
    if (!draft.trim()) return; // 비어 있으면 저장하지 않음
    onEdit(draft.trim());      // App에 새 제목을 알림
    setEditing(false);         // 원래 화면으로
  }

  // 수정 중일 때의 화면
  if (editing) {
    return (
      <li>
        <input
          aria-label="제목 수정"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button onClick={save}>저장</button>
      </li>
    );
  }

  // 평소 화면
  return (
    <li>
      {title} · {minutes}분 {minutes >= 60 && <strong>집중</strong>}
      <button onClick={() => setEditing(true)}>수정</button>
      <button onClick={onRemove}>삭제</button>
    </li>
  );
}
