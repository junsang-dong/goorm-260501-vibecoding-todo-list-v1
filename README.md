# Next ToDo

브라우저에서 바로 쓰는 **오늘(Today) 중심**의 할 일 관리 앱입니다. 서버 없이 동작하며, 데이터는 **브라우저 LocalStorage**에 저장됩니다.

## 주요 기능

- **할 일 관리**: 추가, 완료 체크, 삭제, 제목 더블클릭으로 수정
- **Today 뷰**: 오늘 날짜(`dueDate`)에 해당하는 항목만 표시. 새로 추가하는 할 일은 기본적으로 오늘이며, 미완료 항목이 위에 오도록 정렬
- **라이트 / 다크 테마**: 상단 도구줄에서 선택. 설정은 `localStorage`에 유지 (`next_todo_prefs`)
- **다국어 UI**: 한국어 · 영어 · 일본어 전환 (문구·날짜 표기 등 반영)
- **Markdown 내보내기**: 오늘 목록·전체 목록을 체크리스트 형식의 `.md` 파일로 다운로드
- **정적 배포**: GitHub Pages에 올리면 URL로 바로 사용 가능

## 기술 스택

HTML5, CSS3 (Flexbox), Vanilla JavaScript, LocalStorage, GitHub Pages

## 프로젝트 구조

```
├── index.html   # 마크업, 푸터·도구줄
├── style.css    # Claude 계열 미니멀 톤, 라이트/다크 변수
├── app.js       # Task 엔진, i18n, 테마, 렌더링, Markdown 다운로드
└── README.md
```

## 데이터 모델

각 할 일(Task)은 다음 형태의 객체로 저장됩니다.

| 필드        | 설명 |
| ----------- | ---- |
| `id`        | 고유 ID (`crypto.randomUUID` 또는 폴백) |
| `title`     | 할 일 제목 |
| `completed` | 완료 여부 |
| `createdAt` | 생성 시각 (밀리초 타임스탬프) |
| `dueDate`   | 마감일(로컬 기준 `YYYY-MM-DD`). 새 항목은 기본값이 오늘 |

## LocalStorage 키

| 키 | 내용 |
| --- | --- |
| `tasks` | 할 일 배열(JSON) |
| `next_todo_prefs` | `{ language, theme }` — 언어·테마 설정 |

## 로컬에서 실행

정적 파일이므로 아무 HTTP 서버로 루트를 열면 됩니다.

```bash
cd goorm-260501-vibecoding-todo-list-v1
python3 -m http.server 8080
```

브라우저에서 `http://127.0.0.1:8080/` 로 접속합니다. (`file://` 직접 열기보다 로컬 서버 사용을 권장합니다.)

## GitHub Pages 배포

1. 이 저장소를 GitHub에 푸시합니다.
2. 저장소 **Settings → Pages**에서 Source를 **Deploy from a branch**로 두고, Branch는 `main`, 폴더는 **`/(root)`** 를 선택합니다.
3. 배포가 끝나면 `https://<사용자명>.github.io/<저장소명>/` 형태의 URL에서 앱을 사용할 수 있습니다.

## 크레딧

- 개발 일시: 2026.05.01  
- 개발자: Jay  
- 웹사이트: [nextplatform.net](https://nextplatform.net)  
- 이메일: naebon@naver.com  

## 라이선스

이 프로젝트는 교육·포트폴리오 용도로 제공됩니다. 필요에 따라 라이선스를 추가하세요.
