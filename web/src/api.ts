export type Log = { id: number; title: string; minutes: number };

// 메시지에 상태 코드(status)를 더한 오류
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);       // 메시지는 원래 Error에 맡김
    this.status = status; // 상태 코드는 직접 보관
  }
}

// 모든 요청이 거치는 함수. T는 돌려받을 데이터의 타입
export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    // 오류 응답이 JSON이 아니면 null로 처리
    const data = await res.json().catch(() => null);
    // 메시지와 상태 코드를 함께 담아 던짐
    throw new ApiError(data?.error ?? `요청 실패 (${res.status})`, res.status);
  }
  // 204는 본문이 없으므로 JSON으로 읽지 않음
  return res.status === 204 ? (undefined as T) : res.json();
}