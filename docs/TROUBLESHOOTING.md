# TROUBLESHOOTING

## 2026-08-16 — GitHub Pages 루트 접속 시 404

**문제**
`https://hoho715-park.github.io/guider_introduce/`로 접속하면 404가 발생.

**원인**
GitHub Pages를 "Deploy from a branch" + `/ (root)` 설정으로 사용할 경우, 저장소 루트에 `index.html`이 있어야 한다. 그런데 랜딩 페이지 파일(`index.html`, `style.css`, `script.js`, `assets/`)이 저장소 루트가 아닌 `guider-landing/` 하위 폴더에 있어 루트 경로에서 `index.html`을 찾지 못함.

**해결**
`guider-landing/` 안의 `index.html`, `style.css`, `script.js`, `assets/`를 모두 저장소 루트로 이동하고 빈 `guider-landing/` 폴더를 삭제. 각 파일 내부의 상대경로(`assets/...`, `style.css`, `script.js`)는 파일 기준 상대경로라 이동 후에도 그대로 유효해 별도 경로 수정은 필요 없었음.
