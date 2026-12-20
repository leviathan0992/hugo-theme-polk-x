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
    const code = block.querySelector('pre code') || block.querySelector('pre');
    if (!code) return;
    const tools = document.createElement('div');
    tools.className = 'code-tools';
    const lang = (code.dataset.lang || '').trim().toLowerCase();
    if (lang && lang !== 'text' && lang !== 'plaintext') {
      const label = document.createElement('span');
      label.textContent = languages.get(lang) || lang;
      tools.appendChild(label);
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
        await copyText(code.textContent.replace(/\n$/, ''));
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
});
