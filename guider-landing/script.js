// 데모 영상이 없을 경우 안내 문구로 대체
(function () {
  const video = document.getElementById('demoVideo');
  const fallback = document.getElementById('videoFallback');
  if (!video || !fallback) return;

  video.addEventListener('error', showFallback, true);
  const source = video.querySelector('source');
  if (source) source.addEventListener('error', showFallback);

  function showFallback() {
    video.hidden = true;
    fallback.hidden = false;
  }
})();

// 스크롤에 따라 섹션을 서서히 드러내는 연출
(function () {
  const targets = document.querySelectorAll('.section');
  if (!('IntersectionObserver' in window) || targets.length === 0) return;

  targets.forEach((el) => el.classList.add('reveal'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  targets.forEach((el) => observer.observe(el));
})();

// 성과 지표 숫자 카운트업
(function () {
  const numbers = document.querySelectorAll('[data-count-to]');
  if (!('IntersectionObserver' in window) || numbers.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );

  numbers.forEach((el) => observer.observe(el));

  function animateCount(el) {
    const to = parseFloat(el.dataset.countTo);
    const suffix = el.dataset.suffix || '';
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const duration = 900;
    const start = performance.now();

    requestAnimationFrame(function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = to * eased;
      el.textContent = value.toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    });
  }
})();
