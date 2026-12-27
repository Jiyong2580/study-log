-- IDENTITY: 번호를 자동으로 매김, PRIMARY KEY: 행을 구분하는 기본 키
-- NOT NULL: 비워 둘 수 없음, UNIQUE: 중복 불가
CREATE TABLE users (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL
);

CREATE TABLE logs (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  -- users의 id를 가리킴. 사용자를 지우면(CASCADE) 그 사람의 기록도 삭제
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  minutes    INTEGER NOT NULL CHECK (minutes BETWEEN 1 AND 1440),
  -- 값을 주지 않으면 저장한 시각(now)이 들어감
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- "한 사용자의 최신 기록"을 빨리 찾기 위한 인덱스
CREATE INDEX logs_user_created_idx ON logs (user_id, created_at DESC);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);