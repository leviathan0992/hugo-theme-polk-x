document.addEventListener('DOMContentLoaded', () => {
  const { dataset } = document.documentElement;
  const button = document.getElementById('theme-toggle');
  const updateToggle = () => {
    if (!button) return;
    button.setAttribute('aria-pressed', String(dataset.theme === 'dark'));
    button.setAttribute('aria-label', `Theme: ${dataset.theme} (click to switch)`);
  };

  if (button) {
    button.addEventListener('click', () => {
      dataset.theme = dataset.theme === 'dark' ? 'light' : 'dark';
      dataset.themePref = dataset.theme;
      try {
        localStorage.setItem('theme', dataset.theme);
      } catch {}
      updateToggle();
    });
  }

  if (!dataset.themePref) dataset.themePref = 'system';
  if (window.matchMedia && dataset.themePref === 'system') {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (dataset.themePref !== 'system') return;
      dataset.theme = media.matches ? 'dark' : 'light';
      updateToggle();
    };
    if (media.addEventListener) media.addEventListener('change', onChange);
    else if (media.addListener) media.addListener(onChange);
    onChange();
  } else {
    updateToggle();
  }

  const copyText = (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
    }
    return legacyCopy(text);
  };

  const legacyCopy = (text) =>
    new Promise((resolve, reject) => {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      ok ? resolve() : reject(new Error('copy failed'));
    });

  /* Plain <pre> blocks need a positioned wrapper so the button doesn't scroll with the code */
  document.querySelectorAll('.post .post-content pre:not(.chroma)').forEach((pre) => {
    if (pre.closest('.highlight')) return;
    const wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
  });

  const languages = new Map([
    ['c', 'C'], ['cpp', 'C++'], ['c++', 'C++'], ['sql', 'SQL'], ['go', 'Go'],
    ['shell', 'Shell'], ['bash', 'Bash'], ['clojure', 'Clojure'], ['python', 'Python'],
  ]);
  document.querySelectorAll('.post .highlight, .post .code-wrap').forEach((block) => {
    // Chroma puts table line numbers in a separate first column.
    const code = block.querySelector('.lntd:last-child code') ||
      block.querySelector('pre code') || block.querySelector('pre');
    if (!code) return;
    const tools = document.createElement('div');
    tools.className = 'code-tools';
    const lang = (code.dataset.lang || '').trim().toLowerCase();
    if (lang && lang !== 'text' && lang !== 'plaintext') {
      const label = document.createElement('span');
      label.textContent = languages.get(lang) || lang;
      tools.appendChild(label);
    } else {
      tools.classList.add('is-plain');
    }

    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-copy';
    button.title = '复制代码';
    button.setAttribute('aria-label', '复制代码');
    button.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" ' +
      'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round">' +
      '<rect x="8" y="8" width="13" height="13" rx="2.5"/>' +
      '<path d="M16 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/></svg>';
    let timer;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        // Inline line numbers are siblings of the actual source spans.
        let source = code;
        if (code.querySelector('.ln')) {
          source = code.cloneNode(true);
          source.querySelectorAll('.ln').forEach(number => number.remove());
        }
        await copyText(source.textContent.replace(/\n$/, ''));
        status.textContent = '已复制';
      } catch {
        status.textContent = '复制失败';
      }
      timer = setTimeout(() => { status.textContent = ''; }, 1500);
    });
    tools.append(status, button);
    block.prepend(tools);
  });

  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    if (!link.hasAttribute('rel')) {
      link.setAttribute('rel', 'noopener noreferrer');
    }
  });

  const images = document.querySelectorAll('.post-content img:not(a img, button img)');
  if (images.length && typeof HTMLDialogElement !== 'undefined') {
    initImageViewer(images);
  }
});

function initImageViewer(images) {
  const viewer = document.createElement('dialog');
  viewer.className = 'image-viewer';
  viewer.setAttribute('aria-label', '图片预览');
  viewer.innerHTML = `
    <div class="image-stage"><img draggable="false" alt=""></div>
    <div class="image-controls">
      <button type="button" aria-label="缩小">−</button>
      <button type="button" aria-label="适应窗口" title="适应窗口">100%</button>
      <button type="button" aria-label="放大">+</button>
      <button type="button" aria-label="关闭图片" autofocus>×</button>
    </div>`;
  document.body.appendChild(viewer);
  const stage = viewer.querySelector('.image-stage');
  const photo = stage.querySelector('img');
  const [minus, reset, plus, close] = viewer.querySelectorAll('button');
  const pointers = new Map();
  let scale, x, y, maxScale, aspect, width, height;
  let readingPosition;

  // Keep the picture centered on any axis where it fits.
  function render() {
    const dx = Math.max(0, (width * scale - stage.clientWidth) / 2);
    const dy = Math.max(0, (height * scale - stage.clientHeight) / 2);
    x = Math.max(-dx, Math.min(dx, x));
    y = Math.max(-dy, Math.min(dy, y));
    photo.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    photo.style.cursor = scale === 1 ? 'zoom-in' : 'grab';
    reset.textContent = Math.round(scale * 100) + '%';
    minus.disabled = scale <= 1;
    plus.disabled = scale >= maxScale;
  }

  function layout(resetView = false) {
    // Preserve the image point at the center, even as the fitted dimensions change.
    const centerX = resetView ? 0 : x / (width * scale);
    const centerY = resetView ? 0 : y / (height * scale);
    if (resetView) scale = 1;
    width = Math.max(1, Math.min(stage.clientWidth - 24, (stage.clientHeight - 24) * aspect));
    height = width / aspect;
    x = centerX * width * scale;
    y = centerY * height * scale;
    photo.style.width = width + 'px';
    // Tall diagrams may need much more than 8x to fill the width.
    maxScale = Math.max(8, scale, stage.clientWidth / width, stage.clientHeight / height);
    render();
  }

  function fit() {
    layout(true);
  }

  // Express the zoom anchor relative to the center of the stage.
  function zoom(factor, from, to = from) {
    const next = Math.max(1, Math.min(maxScale, scale * factor));
    if (from) {
      const bounds = stage.getBoundingClientRect();
      const cx = bounds.left + bounds.width / 2;
      const cy = bounds.top + bounds.height / 2;
      x = to.x - cx - (from.x - cx - x) * next / scale;
      y = to.y - cy - (from.y - cy - y) * next / scale;
    } else {
      x *= next / scale;
      y *= next / scale;
    }
    scale = next;
    render();
  }

  minus.onclick = () => zoom(1 / 1.5);
  plus.onclick = () => zoom(1.5);
  reset.onclick = fit;
  close.onclick = () => viewer.close();
  viewer.onclick = (event) => {
    if (event.target === viewer) viewer.close();
  };
  viewer.onclose = () => {
    if (viewer.open || !readingPosition) return;
    pointers.clear();
    photo.removeAttribute('src');
    // Measure after the dialog releases the page scroll lock and text reflows.
    const { image, imageY, viewportY } = readingPosition;
    readingPosition = null;
    const bounds = image.getBoundingClientRect();
    const delta = bounds.top + imageY * bounds.height - viewportY * window.innerHeight;
    if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' });
  };
  window.addEventListener('resize', () => {
    if (viewer.open) layout();
  });
  document.addEventListener('keydown', (event) => {
    if (!viewer.open || event.ctrlKey || event.metaKey || event.altKey) return;
    switch (event.key) {
      case 'ArrowLeft': x += 60; render(); break;
      case 'ArrowRight': x -= 60; render(); break;
      case 'ArrowUp': y += 60; render(); break;
      case 'ArrowDown': y -= 60; render(); break;
      case '+': case '=': zoom(1.5); break;
      case '-': zoom(1 / 1.5); break;
      case '0': fit(); break;
      default: return;
    }
    event.preventDefault();
  });
  stage.addEventListener('wheel', (event) => {
    event.preventDefault();
    const delta = event.deltaY * (event.deltaMode === 0 ? 1 : 16);
    zoom(Math.exp(Math.max(-0.4, Math.min(0.4, -delta * 0.002))), event);
  }, { passive: false });

  function gesture() {
    const [a, b = a] = pointers.values();
    return {
      x: (a.x + b.x) / 2, y: (a.y + b.y) / 2,
      distance: Math.hypot(a.x - b.x, a.y - b.y),
    };
  }

  let tap;
  stage.onpointerdown = (event) => {
    if (event.button !== 0 || pointers.size >= 2) return;
    tap = pointers.size ? null : event;
    pointers.set(event.pointerId, event);
    stage.setPointerCapture(event.pointerId);
  };
  stage.onpointermove = (event) => {
    if (!pointers.has(event.pointerId)) return;
    if (tap && Math.hypot(event.x - tap.x, event.y - tap.y) < 5) return;
    tap = null;
    const before = gesture();
    pointers.set(event.pointerId, event);
    const after = gesture();
    zoom(before.distance ? after.distance / before.distance : 1, before, after);
  };
  stage.onpointerup = (event) => {
    if (!pointers.delete(event.pointerId) || !tap) return;
    if (tap.target === stage) viewer.close();
    else if (scale === 1) zoom(2, tap);
    tap = null;
  };
  stage.onlostpointercapture = (event) => pointers.delete(event.pointerId);

  images.forEach((image) => {
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-haspopup', 'dialog');
    image.setAttribute('aria-label', '放大图片 ' + image.alt);
    image.addEventListener('click', (event) => {
      if (!image.naturalWidth) return;
      const bounds = image.getBoundingClientRect();
      // Anchor the visible part of the original image, including very tall diagrams.
      const visibleY = (Math.max(0, bounds.top) + Math.min(window.innerHeight, bounds.bottom)) / 2;
      readingPosition = {
        image,
        imageY: (visibleY - bounds.top) / bounds.height,
        viewportY: visibleY / window.innerHeight,
      };
      aspect = bounds.width / bounds.height;
      photo.src = image.currentSrc || image.src;
      photo.alt = image.alt;
      photo.style.aspectRatio = String(aspect);
      viewer.showModal();
      fit();
      // A full-height overview can shrink long plans below their inline size.
      // Start on the clicked detail; the percentage button still fits the whole image.
      if (width < bounds.width) {
        const focus = event.detail ? (event.clientY - bounds.top) / bounds.height : 0;
        scale = Math.min(maxScale, Math.min(bounds.width * 1.5, stage.clientWidth - 24) / width);
        y = (0.5 - focus) * height * scale;
        render();
      }
    });
    image.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        image.click();
      }
    });
  });
}
