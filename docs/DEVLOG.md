# DEVLOG

## 2026-08-16 — Guider QR 랜딩 페이지 초안 제작

부스 전시용 QR 코드 랜딩 페이지를 `guider-landing/` 폴더에 정적 페이지(HTML/CSS/JS, 빌드 도구 불필요)로 제작.

- 구성: 히어로 → 문제 제기(48.3% 통계 카드) → 솔루션 4단계 → 시연 영상(assets/demo.mp4 플레이스홀더, 유튜브 iframe 대체 코드 주석 포함) → 성과 지표 5종(카운트업 애니메이션) → 팀 소개(가이드라인, 5인) → 기술 스택 뱃지 → 푸터
- 디자인: 다크 배경 + 핑크(#FF5FA2)→퍼플(#A855F7) 그라디언트, Pretendard Variable 웹폰트(jsdelivr CDN), 모바일 퍼스트 반응형(768px 이상에서 그리드 컬럼 확장)
- 로고: 참고할 기존 로고 에셋(`packages/extension/public/assets/logo.png`)이 이 저장소에는 없어 동일 톤의 핀+화살표 모티프로 `assets/logo.svg` 신규 제작
- `assets/demo.mp4`와 푸터 GitHub 링크(`https://github.com/your-org/guider`)는 플레이스홀더 — 실 파일/URL 확보 후 교체 필요
- 로컬 정적 서버로 4개 리소스(index.html, style.css, script.js, assets/logo.svg) 200 응답 확인

## 2026-08-16 — 로고·시연 영상 실제 에셋 반영

- 팀에서 전달받은 실제 로고(`assets/logo.png`, 핀+순환 화살표 모티프)로 플레이스홀더 SVG 교체. 실제 비율(734×883)에 맞춰 히어로 이미지 `width/height` 속성 보정, favicon/비디오 poster도 함께 갱신. 미사용 `assets/logo.svg`는 삭제
- 실제 시연 영상(`assets/demo.mp4`, 1244×720 H.264/AAC, 54초, 12.4MB)을 받아 배치. ffmpeg로 무손실 remux(`-c copy -movflags +faststart`) 적용해 moov atom을 파일 앞으로 이동 — 전체 다운로드 없이 도착한 데이터부터 재생 시작 가능하도록 개선 (화질/용량 변화 없음)

## 2026-08-16 — 팀 정보 최신화 및 콘텐츠 조정

- 팀 섹션 명칭을 "팀 가이드라인" → "팀 조홍소"로 변경
- 팀원 6인(이원재 PM·AI, 박성호 FE·AI, 박성진 FE, 윤민재 BE, 정찬영 BE, 김명관 AI)으로 명단 갱신, 데스크톱 그리드를 5열 → 3열로 조정
- 팀원 아바타 placeholder를 점선 원 → 검은 원 + 프로필 아이콘(SVG data URI)으로 교체
- 푸터의 "2026 세종특별자치시 데이터·AI 활용 경진대회 출품작" 문구 삭제, GitHub 링크를 `https://github.com/wonjae1230/Guider`로 교체

## 2026-08-16 — GitHub Pages 배포를 위해 랜딩 페이지 파일을 저장소 루트로 이동

- GitHub Pages(Deploy from branch, `/` root 설정)가 저장소 루트의 `index.html`을 요구해 `https://hoho715-park.github.io/guider_introduce/` 접속 시 404가 발생하던 문제 해결
- `guider-landing/index.html`, `style.css`, `script.js`, `assets/`를 저장소 루트로 이동(`git mv`), 빈 `guider-landing/` 폴더 삭제
- 모든 내부 참조가 파일 기준 상대경로였기 때문에 경로 수정 없이 그대로 유효함을 확인. 로컬 서버로 index.html/style.css/script.js/assets/logo.png/assets/demo.mp4 200 응답 재확인
- 상세 원인·해결 내용은 `docs/TROUBLESHOOTING.md`에 별도 기록

## 2026-08-16 — 데모 영상 재인코딩 (배포 환경 재생 불가 대응)

- 배포된 GitHub Pages에서 실제 브라우저(시크릿·게스트 모드 포함)로 데모 영상이 재생되지 않는 문제 발생. 네트워크 요청은 206으로 정상 응답했으나 재생은 계속 실패
- Puppeteer/Playwright로 배포 URL을 직접 로드해 Chrome·WebKit 양쪽 엔진에서는 재생이 성공하는 것을 확인 → 사용자 실제 환경의 하드웨어 비디오 디코더 호환성 문제로 추정
- `ffmpeg -c:v libx264 -profile:v high -level 4.0 -pix_fmt yuv420p -c:a aac -movflags +faststart`로 `assets/demo.mp4`를 완전히 재인코딩(기존은 원본 그대로 무손실 remux만 적용한 상태였음). 용량도 12.4MB → 3.0MB로 감소
- 상세 진단 과정은 `docs/TROUBLESHOOTING.md`에 기록

## 2026-08-16 — 시연 영상을 GIF로 전환

- 재인코딩까지 했음에도 사용자 실제 환경에서 `<video>` 재생이 계속 실패해, `<video>`를 걷어내고 `assets/demo.gif`(640×370, 12fps, 6.1MB, `ffmpeg palettegen/paletteuse`로 생성)를 `<img>`로 표시하는 방식으로 전환. 이미지 태그는 코덱/디코더 이슈 자체가 없어 재생 실패 원인을 근본적으로 제거함
- `script.js`의 video error 감지·fallback 로직(`demoVideo`, `videoFallback`) 제거, `style.css`의 `.video-fallback` 규칙 제거, `.video-wrap` 대상에 `img` 추가
- 나중에 mp4/유튜브 방식으로 되돌릴 수 있도록 index.html에 대체 코드 주석 유지, 기존 `assets/demo.mp4`는 삭제하지 않고 보관
