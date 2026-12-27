# 1단계: 화면 빌드
FROM node:24-slim AS web
WORKDIR /web
# 패키지 목록을 먼저 복사하면, 목록이 그대로일 때 설치 결과를 재사용함
COPY web/package*.json ./
RUN npm ci
COPY web ./
RUN npm run build

FROM node:24-slim
# 2단계: 실제로 실행할 이미지. 이 단계에 담긴 것만 배포됨
WORKDIR /app
ENV NODE_ENV=production
COPY api/package*.json ./
# 개발용 패키지는 빼고 설치
RUN npm ci --omit=dev
COPY api ./
# 1단계에서 만든 화면 파일만 가져옴
COPY --from=web /web/dist ./public
# 관리자(root)가 아닌 일반 사용자로 실행
USER node
CMD ["node", "src/server.ts"]