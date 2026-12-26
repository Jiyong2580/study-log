import { useState } from "react";
import { LogForm } from "./LogForm";
import { LogItem } from "./LogItem"; // 맨 위에 추가
import { useStoredState } from "./useStoredState";

type Log = { id: string; title: string; minutes: number };

export default function App() {
  // 기록 목록을 기억하는 상태. 처음에는 빈 배열
  const [logs, setLogs] = useStoredState<Log[]>("logs", []);
  const [query, setQuery] = useState("");
  // 제목에 검색어가 들어간 기록만 남김
  // 양쪽을 소문자로 바꿔 대소문자를 구분하지 않음
  const visible = logs.filter((log) =>
    log.title.toLowerCase().includes(query.toLowerCase()),
  );

  // 목록에서 계산할 수 있으므로 상태로 만들지 않음
  const total = logs.reduce((sum, log) => sum + log.minutes, 0);

  function addLog(title: string, minutes: number) {
    setLogs([...logs, { id: crypto.randomUUID(), title, minutes }]);
  }
  function removeLog(id: string) {
    // id가 다른 기록만 남긴 새 배열로 교체
    setLogs(logs.filter((log) => log.id !== id));
  }
  function editLog(id: string, title: string) {
    // id가 같은 기록만 복사해서 제목을 바꾸고, 나머지는 그대로 둠
    setLogs(logs.map((log) => (log.id === id ? { ...log, title } : log)));
  }
  return (
    <main>
      <h1>스터디 로그</h1>
      <LogForm onAdd={addLog} />
      <p>총 {total}분</p>

      {/* 새로 추가: 검색창 */}
      <label>
        검색
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>

      {logs.length === 0 && <p>아직 기록이 없습니다.</p>}
      <ul className="logs">
        {/* 바뀐 곳: logs.map → visible.map */}
        {visible.map((log) => (
          <LogItem
            key={log.id}
            title={log.title}
            minutes={log.minutes}
            onEdit={(title) => editLog(log.id, title)}
            onRemove={() => removeLog(log.id)}
          />
        ))}
      </ul>
    </main>
  );
}