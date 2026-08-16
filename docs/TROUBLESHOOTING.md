# TROUBLESHOOTING

## 2026-08-16 — GitHub Pages 루트 접속 시 404

**문제**
`https://hoho715-park.github.io/guider_introduce/`로 접속하면 404가 발생.

**원인**
GitHub Pages를 "Deploy from a branch" + `/ (root)` 설정으로 사용할 경우, 저장소 루트에 `index.html`이 있어야 한다. 그런데 랜딩 페이지 파일(`index.html`, `style.css`, `script.js`, `assets/`)이 저장소 루트가 아닌 `guider-landing/` 하위 폴더에 있어 루트 경로에서 `index.html`을 찾지 못함.

**해결**
`guider-landing/` 안의 `index.html`, `style.css`, `script.js`, `assets/`를 모두 저장소 루트로 이동하고 빈 `guider-landing/` 폴더를 삭제. 각 파일 내부의 상대경로(`assets/...`, `style.css`, `script.js`)는 파일 기준 상대경로라 이동 후에도 그대로 유효해 별도 경로 수정은 필요 없었음.

## 2026-08-16 — 배포된 사이트에서 데모 영상이 재생되지 않음 (fallback만 표시)

**문제**
GitHub Pages 배포 후 실제 브라우저(Chrome, 시크릿 모드·게스트 모드 포함)에서 시연 영상 섹션에 `<video>` 대신 "시연 영상을 준비 중입니다" fallback 문구만 표시됨. DevTools Network 탭에서는 `demo.mp4` 요청이 `206 Partial Content`로 정상 응답(캐시 히트, 4ms)했는데도 재생되지 않음.

**진단 과정**
- 배포 URL의 `assets/demo.mp4`를 `curl -I`로 직접 확인: 200/206, `Content-Type: video/mp4`, `Accept-Ranges: bytes`, 로컬 파일과 동일한 크기 → 서버·CDN(Fastly) 응답은 정상
- `ffmpeg -v warning -i demo.mp4 -f null -`로 프레임 단위 디코드 검증 → 경고/에러 없음, 파일 구조(moov 위치 등)도 정상
- Puppeteer(Chrome, headless)와 Playwright(WebKit)로 배포 URL을 직접 로드해 `video.error`/`readyState`를 확인 → 두 엔진 모두 정상 재생, `error: null`
- 사용자 환경에서 시크릿 모드·게스트 모드(확장 프로그램 완전 배제)로도 재현됨 → 브라우저 캐시·확장 프로그램 문제 아님
- 네트워크 요청은 성공(206)인데도 재생 실패 → 하드웨어 가속 비디오 디코더가 해당 인코딩 스트림을 거부하는 것으로 추정(헤드리스 테스트는 소프트웨어 디코딩 경로를 타서 문제가 재현되지 않았을 가능성). 화면 녹화 툴이 만든 원본 mp4가 기술적으로는 유효하지만 일부 하드웨어 디코더가 까다롭게 구는 스트림 특성을 가졌던 것으로 판단

**해결**
`-c copy` 무손실 remux 대신 `ffmpeg -c:v libx264 -profile:v high -level 4.0 -pix_fmt yuv420p -c:a aac -movflags +faststart`로 완전히 다시 인코딩. 표준적인 H.264 High Profile/Level 4.0 스트림으로 재생성해 디코더 호환성을 확보. 부수적으로 파일 크기도 12.4MB → 3.0MB로 감소.
