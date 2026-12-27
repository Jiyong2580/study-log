import { useState } from "react";
import { api } from "./api";

export function SignupForm({ onSignup }: { onSignup: () => void }) {
  const [error, setError] = useState("");

  async function signup(form: FormData) {
    const body = { email: form.get("email"), password: form.get("password") };
    try {
      await api("/auth/signup", "POST", body); // 가입
      await api("/auth/login", "POST", body);  // 이어서 로그인
      onSignup();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form action={signup}>
      <label>이메일 <input name="email" type="email" required /></label>
      <label>
        비밀번호(10자 이상)
        <input name="password" type="password" minLength={10} required />
      </label>
      <button>가입하기</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}