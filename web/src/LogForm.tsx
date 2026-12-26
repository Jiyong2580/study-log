import { useState, type SubmitEvent } from "react";

// 부모가 넘겨줄 값의 타입. onAdd는 제목과 시간을 받는 함수
type Props = { onAdd: (title: string, minutes: number) => void };

export function LogForm({ onAdd }: Props) {
  // [현재 값, 값을 바꾸는 함수]. 괄호 안은 처음 값
  const [title, setTitle] = useState("");
  const [minutes, setMinutes] = useState(30);

  function handleSubmit(e: SubmitEvent) {
    e.preventDefault(); // 페이지가 새로고침되는 것을 막습니다
    // trim은 앞뒤 공백 제거. 내용이 비었으면 여기서 끝냄
    if (!title.trim()) return;
    // 기록 추가는 부모에게 맡기고, 입력란은 비움
    onAdd(title.trim(), minutes);
    setTitle("");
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
      <button>추가</button>
    </form>
  );
}