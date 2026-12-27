import { useState } from "react";
import { api } from "./api";

export function LoginForm({ onLogin }: { onLogin: () => void }) {
  const [error, setError] = useState("");

  // 폼을 제출하면 React가 입력값을 FormData로 넘겨줌
  async function login(form: FormData) {
    try {
      await api("/auth/login", "POST", {
        email: form.get("email"),
        password: form.get("password"),
      });
      onLogin();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form action={login}>
      <label>이메일 <input name="email" type="email" required /></label>
      <label>비밀번호 <input name="password" type="password" required /></label>
      <button>로그인</button>
      {/* error가 비어 있지 않을 때만 표시 */}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}