import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { pool } from "./db.ts";
import { rateLimit } from "express-rate-limit";
// 7일을 밀리초로 나타낸 값
const WEEK = 7 * 24 * 60 * 60 * 1000;
// 토큰을 되돌릴 수 없는 값(해시)으로 변환
const hash = (token: string) => createHash("sha256").update(token).digest("hex");
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  // 배포 환경에서만 HTTPS 전용으로 설정
  secure: process.env.NODE_ENV === "production",
} as const;

// bcrypt는 비밀번호를 72바이트까지만 사용하므로 최대 길이를 둠
const Credentials = z.object({
  email: z.email().toLowerCase(),
  password: z.string().min(10).max(72),
});

// Router: 관련된 라우트를 묶는 작은 앱
export const auth = Router();

auth.post("/signup", async (req, res) => {
  const input = Credentials.safeParse(req.body);
  if (!input.success) {
    return res.status(400).json({ error: "이메일과 10자 이상의 비밀번호가 필요합니다" });
  }
  const { email, password } = input.data;
  const result = await pool.query(
    // 같은 이메일이 있으면 저장하지 않고 넘어가므로 rowCount가 0이 됨
    `INSERT INTO users (email, password_hash) VALUES ($1, $2)
     ON CONFLICT (email) DO NOTHING RETURNING id`,
    // 12는 계산 강도. 1 커질 때마다 걸리는 시간이 약 두 배
    [email, await bcrypt.hash(password, 12)],
  );
  if (result.rowCount === 0) {
    return res.status(409).json({ error: "이미 가입된 이메일입니다" });
  }
  res.status(201).json({ email });
});
// 같은 곳에서 15분에 10번까지만 허용
auth.use("/login", rateLimit({
  windowMs: 15 * 60 * 1000, // 15분을 밀리초로
  limit: 10,                // 최대 횟수
  message: { error: "로그인 시도가 너무 많습니다. 15분 뒤에 다시 하세요" },
}));
auth.post("/login", async (req, res) => {
  const input = Credentials.safeParse(req.body);
  const fail = () =>
    res.status(401).json({ error: "이메일 또는 비밀번호가 올바르지 않습니다" });
  if (!input.success) return fail();

  const { rows } = await pool.query(
    "SELECT id, password_hash FROM users WHERE email = $1",
    [input.data.email],
  );
  const user = rows[0];
  // 입력한 비밀번호가 저장된 해시와 맞는지 확인
  if (!user || !(await bcrypt.compare(input.data.password, user.password_hash))) {
    return fail();
  }

  // 추측할 수 없는 임의의 토큰. 원본은 쿠키에, 해시는 데이터베이스에 저장
  const token = randomBytes(32).toString("hex");
  await pool.query(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)",
    [hash(token), user.id, new Date(Date.now() + WEEK)],
  );
  res.cookie("session", token, { ...cookieOptions, maxAge: WEEK });
  res.json({ email: input.data.email });
});

auth.post("/logout", async (req, res) => {
  const token = req.cookies.session;
  if (typeof token === "string") {
    await pool.query("DELETE FROM sessions WHERE token_hash = $1", [hash(token)]);
  }
  res.clearCookie("session", cookieOptions);
  res.status(204).end();
});

// 라우트보다 먼저 실행되는 미들웨어. 로그인했으면 next()로 통과시킴
export const requireUser: RequestHandler = async (req, res, next) => {
  const token = req.cookies.session;
  if (typeof token === "string") {
    const { rows } = await pool.query(
      "SELECT user_id FROM sessions WHERE token_hash = $1 AND expires_at > now()",
      [hash(token)],
    );
    if (rows[0]) {
      // 이번 요청을 처리하는 뒤쪽 라우트가 쓸 수 있게 저장
      res.locals.userId = rows[0].user_id;
      return next();
    }
  }
  res.status(401).json({ error: "로그인이 필요합니다" });
};
