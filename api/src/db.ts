import pg from "pg";

// Pool은 데이터베이스 연결을 만들어 두고 재사용함
// 접속 주소는 .env의 DATABASE_URL에서 읽음
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});