import express from "express";
import { z } from "zod";
import { pool } from "./db.ts";
import cookieParser from "cookie-parser";
import { auth, requireUser } from "./auth.ts";
const app = express();
app.use(express.json()); // JSON 본문을 req.body로 읽습니다
app.use(cookieParser());
app.use("/api/auth", auth);
app.use("/api/logs", requireUser);


// coerce: 글자 "3"을 숫자 3으로 바꾼 뒤 검사. 최댓값은 INTEGER의 한계
const LogId = z.coerce.number().int().positive().max(2147483647);

// SQL의 $1 자리에는 뒤에 넘긴 배열의 첫 번째 값이 안전하게 들어감
app.get("/api/logs", async (req, res) => {
  const { rows } = await pool.query(
    `SELECT id, title, minutes FROM logs
     WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100`,
    [res.locals.userId],
  );
  res.json(rows);
});

app.post("/api/logs", async (req, res) => {
  const input = LogInput.safeParse(req.body);
  if (!input.success) {
    return res.status(400).json({ error: "제목과 시간(1~1440분)을 확인하세요" });
  }
  const { rows } = await pool.query(
    // RETURNING: 저장한 행을 바로 돌려받음
    `INSERT INTO logs (user_id, title, minutes)
     VALUES ($1, $2, $3) RETURNING id, title, minutes`,
    [res.locals.userId, input.data.title, input.data.minutes],
  );
  res.status(201).json(rows[0]);
});

app.delete("/api/logs/:id", async (req, res) => {
  const id = LogId.safeParse(req.params.id);
  // user_id도 함께 확인해 남의 기록은 지우지 못하게 함
  const result = id.success
    ? await pool.query("DELETE FROM logs WHERE id = $1 AND user_id = $2", [
        id.data,
        res.locals.userId,
      ])
    : null;
  // rowCount는 지워진 행의 수. 0이거나 id가 잘못됐으면 404
  if (!result?.rowCount) {
    return res.status(404).json({ error: "기록을 찾을 수 없습니다" });
  }
  res.status(204).end();
});

// 허용할 입력의 조건
// title: 앞뒤 공백을 뺀 1~100자, minutes: 1~1440 사이의 정수
const LogInput = z.object({
  title: z.string().trim().min(1).max(100),
  minutes: z.number().int().min(1).max(1440),
});

// req: 들어온 요청, res: 돌려줄 응답
app.patch("/api/logs/:id", async (req, res) => {
  const id = LogId.safeParse(req.params.id);
  const input = LogInput.partial().safeParse(req.body);
  if (!id.success || !input.success) {
    return res.status(400).json({ error: "입력값을 확인하세요" });
  }
  const { rows } = await pool.query(
    // COALESCE: 새 값이 없으면 기존 값을 그대로 씀
    `UPDATE logs
     SET title = COALESCE($1, title), minutes = COALESCE($2, minutes)
     WHERE id = $3 AND user_id = $4
     RETURNING id, title, minutes`,
    [input.data.title, input.data.minutes, id.data, res.locals.userId],
  );
  if (!rows[0]) {
    return res.status(404).json({ error: "기록을 찾을 수 없습니다" });
  }
  res.json(rows[0]);
});
// 3000번 포트에서 요청을 기다림
app.listen(3000, () => console.log("http://localhost:3000"));