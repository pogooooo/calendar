# CRONOS

웹, Windows 바탕화면, Android 홈 화면에서 같은 일정을 확인하고 수정할 수 있는 달력

[웹 사이트](https://cronos.pogoo.workers.dev) · [다운로드](https://cronos.pogoo.workers.dev/download)

## 사용 방법

### 1. 일정 등록

달력에서 날짜를 선택한 후 할 일을 입력한다.
여러 날에 걸쳐 진행하는 작업은 프로젝트에서 시작일과 종료일을 지정한다.

### 2. 위젯 설정

Windows 바탕화면이나 Android 홈 화면에 필요한 위젯을 추가한다.
오늘 할 일, 주간 달력, 월간 달력 등을 선택할 수 있다.

### 3. 다른 기기에서 일정 확인

웹에서 등록한 일정을 휴대폰에서도 관리하려면 같은 계정으로 로그인한다.
휴대폰에서 완료한 일정을 체크하면 웹에서도 완료 여부를 확인할 수 있다.

## 위젯 연동

Windows에서 오늘 할 일과 월간 달력을 같이 띄워도 각 창에서 일정을 따로 관리한다.
오늘 할 일에서 일정을 수정하면 변경된 데이터의 종류를 `localStorage`에 기록한다. 월간 달력은 [storage 이벤트](src/lib/dataSync.ts)를 받아 일정을 다시 불러온다.

Android 홈 위젯은 앱을 열지 않고도 [위젯 API](src/app/api/widget/todo/route.api.ts)를 통해 일정을 조회하거나 수정할 수 있다.

## 프로젝트 타임라인

1일부터 3일까지 진행하는 작업이 있을 경우 3일에 시작하는 작업은 날짜가 겹쳐 다음 줄에 표시한다. 4일에 시작하는 작업은 첫 번째 줄에 표시할 수 있다.

[packTimelineRows](src/lib/projectTimelineLayout.ts)에서 작업을 시작일 순으로 정렬한 후 이전 작업의 종료일이 새 작업의 시작일보다 빠른 첫 번째 줄에 배치한다.

## 웹 실행 방법

`.env`에 개발용 `AUTH_SECRET`과 `DATABASE_URL`을 설정한다. SQLite 주소는 `file:./dev.db` 형식으로 입력한다.

```sh
npm ci
npx prisma generate
```

로컬 D1을 처음 사용할 경우 아래 명령으로 테이블을 생성한다.

```sh
npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script > d1-schema.sql
npx wrangler d1 execute cronos --local --file=d1-schema.sql
```

`npm run dev`를 실행한 후 [localhost:3000](http://localhost:3000)에 접속한다.
