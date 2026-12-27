import { useEffect, useState } from "react";
import { api, ApiError, type Log } from "./api";
import { LogForm } from "./LogForm";
import { LogItem } from "./LogItem";
import { LoginForm } from "./LoginForm";
import { SignupForm } from "./SignupForm";

export default function App() {
  const [logs, setLogs] = useState<Log[]>([]);
  // 지금 어떤 화면을 보여 줄지 나타내는 상태
  const [status, setStatus] = useState<"loading" | "ready" | "login" | "error">("loading");
  const [message, setMessage] = useState("");
  const [joining, setJoining] = useState(false); // 회원가입 화면인가?
  const [query, setQuery] = useState(""); // 검색어
  useEffect(() => {
    let ignore = false; // 화면이 사라진 뒤 도착한 응답은 버립니다
    api<Log[]>("/logs")
      .then((data) => {
        if (ignore) return;
        setLogs(data);
        setStatus("ready");
      })
      .catch((err: Error) => {
        if (ignore) return;
        // 401이면 로그인 화면으로
        if (err instanceof ApiError && err.status === 401) {
          setStatus("login");
          return;
        }
        setMessage(err.message);
        setStatus("error");
      });
    // 컴포넌트가 사라질 때 실행되는 정리 함수
    return () => {
      ignore = true;
    };
  }, []);

  async function addLog(title: string, minutes: number) {
    try {
      // 서버가 저장에 성공한 뒤에만 목록에 추가
      const log = await api<Log>("/logs", "POST", { title, minutes });
      setLogs((prev) => [log, ...prev]);
      setMessage("");
      return true;  // 추가: 성공
    } catch (err) {
      setMessage((err as Error).message);
      return false; // 추가: 실패
    }
  }
  async function logout() {
    try {
      await api("/auth/logout", "POST");
      location.reload(); // 새로고침하면 로그인 화면이 나옴
    } catch (err) {
      setMessage((err as Error).message);
    }
  }
  async function removeLog(id: number) {
    try {
      await api(`/logs/${id}`, "DELETE");                       // 서버에서 먼저 지우고
      setLogs((prev) => prev.filter((log) => log.id !== id));   // 화면에서도 지움
      setMessage("");
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  async function editLog(id: number, title: string) {
    try {
      const updated = await api<Log>(`/logs/${id}`, "PATCH", { title });
      // 서버가 돌려준 기록으로 교체
      setLogs((prev) => prev.map((log) => (log.id === id ? updated : log)));
      setMessage("");
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  // 제목에 검색어가 들어간 기록만 남김
  const visible = logs.filter((log) =>
    log.title.toLowerCase().includes(query.toLowerCase()),
  );
  const total = logs.reduce((sum, log) => sum + log.minutes, 0);
  // 여기서 화면을 돌려주면 아래 코드는 실행되지 않음
  if (status === "loading") return <p>불러오는 중…</p>;
  if (status === "login") {
    return (
      <main>
        <h1>{joining ? "회원가입" : "로그인"}</h1>
        {joining ? (
          <SignupForm onSignup={() => location.reload()} />
        ) : (
          <LoginForm onLogin={() => location.reload()} />
        )}
        <button onClick={() => setJoining(!joining)}>
          {joining ? "로그인으로 돌아가기" : "회원가입하기"}
        </button>
      </main>
    );
  }
  if (status === "error") return <p role="alert">{message}</p>;

  return (
    <main>
      <h1>스터디 로그</h1>
      <button onClick={logout}>로그아웃</button>
      <LogForm onAdd={addLog} />
      {message && <p role="alert">{message}</p>}
      <p>총 {total}분</p>
      <label>
        검색
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>

      {logs.length === 0 && <p>아직 기록이 없습니다.</p>}
      {logs.length > 0 && visible.length === 0 && <p>검색 결과가 없습니다.</p>}
      <ul className="logs">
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