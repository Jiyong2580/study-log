// 기록 하나의 모양을 정한 타입
type Log = { id: number; title: string; minutes: number };

// index.html의 <div id="app">을 찾음
// 끝의 !는 "반드시 있다"고 TypeScript에 알리는 표시
const app = document.querySelector<HTMLDivElement>("#app")!;

// async 함수는 Promise(나중에 도착할 값)를 돌려줌
async function loadLogs(): Promise<Log[]> {
  const res = await fetch("/logs.json");
  // fetch는 404나 500에도 오류를 내지 않으므로 직접 확인
  if (!res.ok) throw new Error(`요청 실패: ${res.status}`);
  // 응답 글자를 JavaScript 값으로 변환
  return res.json();
}

async function render() {
  // 응답이 오기 전에 먼저 보여 줄 문구
  app.textContent = "불러오는 중…";
  try {
    // 응답이 올 때까지 기다림. 실패하면 아래 catch로 이동
    const logs = await loadLogs();
    const list = document.createElement("ul");
    for (const log of logs) {
      const item = document.createElement("li");
      // 백틱(`) 안의 ${}에는 변수 값이 들어감
      item.textContent = `${log.title} · ${log.minutes}분`;
      list.append(item);
    }
    // 기존 문구를 지우고 완성된 목록으로 교체
    app.replaceChildren(list);
  } catch {
    app.textContent = "기록을 불러오지 못했습니다.";
  }
}

render();

const button = document.createElement("button"); // 버튼 만들기
button.textContent = "다시 불러오기";              // 글자 넣기
button.addEventListener("click", render);        // 누르면 render 실행
app.after(button);                               // app 바로 뒤에 붙이기