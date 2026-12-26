import { useState } from "react";
import { LogForm } from "./LogForm";
import { LogItem } from "./LogItem"; // 맨 위에 추가

type Log = { id: string; title: string; minutes: number };

export default function App() {
  // 기록 목록을 기억하는 상태. 처음에는 빈 배열
  const [logs, setLogs] = useState<Log[]>([]);
  // 목록에서 계산할 수 있으므로 상태로 만들지 않음
  const total = logs.reduce((sum, log) => sum + log.minutes, 0);

  function addLog(title: string, minutes: number) {
    // 기존 배열을 펼쳐(...) 새 기록을 더한 새 배열로 교체
    setLogs([...logs, { id: crypto.randomUUID(), title, minutes }]);
  }

  return (
    <main>
      <h1>스터디 로그</h1>
      <LogForm onAdd={addLog} />
      <p>총 {total}분</p>
      {logs.length === 0 && <p>아직 기록이 없습니다.</p>}
      
      <ul className="logs">
        {logs.map((log) => (
          <LogItem key={log.id} title={log.title} minutes={log.minutes} />
        ))}
      </ul>
    </main>
  );
}