import { useEffect, useState } from "react";

// T는 저장할 값의 타입. 쓰는 곳에서 정하므로 여러 타입에 쓸 수 있음
export function useStoredState<T>(key: string, initial: T) {
  // useState에 함수를 넘기면 처음 나타날 때만 실행됨
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem(key);
    // 저장소에는 글자만 들어가므로 JSON.parse로 원래 값으로 되돌림
    return saved ? JSON.parse(saved) : initial;
  });

  useEffect(() => {
    // value가 바뀔 때마다 브라우저에 저장
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  // as const: [값, 함수] 순서와 타입을 그대로 유지
  return [value, setValue] as const;
}