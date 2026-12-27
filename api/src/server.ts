import { app } from "./app.ts"; // 주방을 가져와서

// 배포 서비스가 정해 준 PORT를 쓰고, 없으면 3000 사용
const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`)); // 문을 염