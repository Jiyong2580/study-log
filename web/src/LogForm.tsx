import { useState, type SubmitEvent } from "react";

// 부모가 넘겨줄 값의 타입. onAdd는 제목과 시간을 받는 함수

// Promise<boolean>: 나중에 성공(true)인지 실패(false)인지 알려 줌
type Props = { onAdd: (title: string, minutes: number) => Promise<boolean> };
export function LogForm({ onAdd }: Props) {
  // [현재 값, 값을 바꾸는 함수]. 괄호 안은 처음 값
  const [title, setTitle] = useState("");
  const [minutes, setMinutes] = useState(30);
  const [saving, setSaving] = useState(false); // 지금 저장 중인가?
  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault(); // 페이지가 새로고침되는 것을 막습니다
    if (!title.trim()) return;

    setSaving(true);                                  // 버튼 잠그기
    const ok = await onAdd(title.trim(), minutes);    // 결과 기다리기
    setSaving(false);                                 // 버튼 풀기
    if (ok) setTitle("");                             // 성공했을 때만 비우기
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        공부한 내용
        {/* 입력란의 값을 title 상태와 항상 같게 유지 */}
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>
        시간(분)
        <input
          type="number"
          min={1}
          max={1440}
          value={minutes}
          // 입력란의 값은 글자라서 숫자로 바꿔 저장
          onChange={(e) => setMinutes(Number(e.target.value))}
        />
      </label>
      <button disabled={saving}>{saving ? "저장 중…" : "추가"}</button>
    </form>
  );
}