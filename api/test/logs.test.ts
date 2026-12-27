import request from "supertest";
import { afterAll, beforeEach, expect, test } from "vitest";
import { app } from "../src/app.ts";
import { pool } from "../src/db.ts";

// 각 테스트 전에 데이터를 비워 서로 영향을 주지 않게 함
beforeEach(async () => {
    await pool.query("TRUNCATE users RESTART IDENTITY CASCADE");
});
// 모두 끝나면 데이터베이스 연결을 닫음
afterAll(() => pool.end());

// 가입과 로그인을 마친 사용자를 만드는 도우미 함수
async function loginAs(email: string) {
    const agent = request.agent(app); // 쿠키를 기억하는 가상 브라우저
    const body = { email, password: "correct-horse-1" };
    await agent.post("/api/auth/signup").send(body).expect(201);
    await agent.post("/api/auth/login").send(body).expect(200);
    return agent;
}

test("로그인하지 않으면 기록을 볼 수 없다", async () => {
    await request(app).get("/api/logs").expect(401);
});

test("기록을 추가하면 목록에 나온다", async () => {
    const me = await loginAs("me@example.com");
    await me.post("/api/logs").send({ title: "SQL", minutes: 50 }).expect(201);
    const res = await me.get("/api/logs").expect(200);
    // 응답에 이 값들이 들어 있는지 확인 (적지 않은 id는 비교하지 않음)
    expect(res.body).toMatchObject([{ title: "SQL", minutes: 50 }]);
});

test("남의 기록은 지울 수 없다", async () => {
    const me = await loginAs("me@example.com");
    const other = await loginAs("other@example.com");
    const { body } = await me.post("/api/logs").send({ title: "SQL", minutes: 50 });
    // 다른 사용자가 지우려 하면 404가 나오고, 내 기록은 그대로 1개
    await other.delete(`/api/logs/${body.id}`).expect(404);
    expect((await me.get("/api/logs")).body).toHaveLength(1);
});