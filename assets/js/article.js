/**
 * Article page — copy buttons. The deferred Prism scripts highlight code once after parsing.
 */

(function () {
  'use strict';

  function initCopyButtons() {
    function copyToClipboard(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text);
      }
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        return Promise.resolve();
      } finally {
        document.body.removeChild(ta);
      }
    }

    document.querySelectorAll('.code').forEach(function (block) {
      const button = block.querySelector('.code-copy');
      const code = block.querySelector('pre code');
      if (!button || !code) return;

      function report(message) {
        button.textContent = message;
        setTimeout(function () { button.textContent = 'Copy'; }, 2000);
      }
      button.addEventListener('click', function () {
        copyToClipboard(code.textContent.trim())
          .then(function () { report('Copied'); })
          .catch(function () { report('Copy failed'); });
      });
      button.hidden = false;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCopyButtons);
  } else {
    initCopyButtons();
  }
})();
