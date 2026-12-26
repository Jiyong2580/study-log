import express from "express";
import { z } from "zod";

const app = express();
app.use(express.json()); // JSON 본문을 req.body로 읽습니다

type Log = { id: number; title: string; minutes: number };
// 메모리에만 저장하므로 서버를 끄면 사라짐 (8주차에 데이터베이스로 교체)
let logs: Log[] = [];
let nextId = 1;

// 허용할 입력의 조건
// title: 앞뒤 공백을 뺀 1~100자, minutes: 1~1440 사이의 정수
const LogInput = z.object({
  title: z.string().trim().min(1).max(100),
  minutes: z.number().int().min(1).max(1440),
});

// req: 들어온 요청, res: 돌려줄 응답
app.get("/api/logs", (req, res) => {
  res.json(logs);
});

app.post("/api/logs", (req, res) => {
  // safeParse는 오류를 던지지 않고 success에 검사 결과를 담아 줌
  const input = LogInput.safeParse(req.body);
  if (!input.success) {
    return res.status(400).json({ error: "제목과 시간(1~1440분)을 확인하세요" });
  }
  // nextId를 id로 쓴 뒤 1 늘림. 아래 201은 "새로 만들었음"이라는 뜻
  const log = { id: nextId++, ...input.data };
  logs.push(log);
  res.status(201).json(log);
});

app.delete("/api/logs/:id", (req, res) => {
  // 주소의 :id 자리에 온 값은 글자라서 숫자로 변환
  const id = Number(req.params.id);
  // some: 조건에 맞는 항목이 하나라도 있으면 true
  if (!logs.some((log) => log.id === id)) {
    return res.status(404).json({ error: "기록을 찾을 수 없습니다" });
  }
  logs = logs.filter((log) => log.id !== id);
  res.status(204).end();
});
app.patch("/api/logs/:id", (req, res) => {
  // 1. 보낸 값 검사
  const input = LogInput.partial().safeParse(req.body);
  if (!input.success) {
    return res.status(400).json({ error: "입력값을 확인하세요" });
  }

  // 2. 고칠 기록 찾기
  const log = logs.find((log) => log.id === Number(req.params.id));
  if (!log) {
    return res.status(404).json({ error: "기록을 찾을 수 없습니다" });
  }

  // 3. 보낸 값만 덮어쓰고 돌려주기
  Object.assign(log, input.data);
  res.json(log);
});
// 3000번 포트에서 요청을 기다림
app.listen(3000, () => console.log("http://localhost:3000"));