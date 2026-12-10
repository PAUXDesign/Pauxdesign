function initDraggableCards(boardSelector, cardSelector) {
  const board = document.querySelector(boardSelector);
  if (!board || board.dataset.dragReady === 'true') return;
  board.dataset.dragReady = 'true';
  const notes = [...board.querySelectorAll(cardSelector)];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const getLimits = (baseRect, boardRect) => ({
    minX: Math.max(-32, boardRect.left + 4 - baseRect.left),
    maxX: Math.min(32, boardRect.right - 4 - baseRect.right),
    minY: Math.max(-32, boardRect.top + 4 - baseRect.top),
    maxY: Math.min(32, boardRect.bottom - 4 - baseRect.bottom)
  });
  let dragState = null;

  notes.forEach((note) => {
    note.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || !event.isPrimary) return;
      const bounds = note.getBoundingClientRect();
      const offsetX = parseFloat(note.style.getPropertyValue('--drag-x')) || 0;
      const offsetY = parseFloat(note.style.getPropertyValue('--drag-y')) || 0;
      dragState = {
        note,
        pointerId: event.pointerId,
        pointerX: event.clientX,
        pointerY: event.clientY,
        offsetX,
        offsetY,
        baseRect: new DOMRect(
          bounds.left - offsetX,
          bounds.top - offsetY,
          bounds.width,
          bounds.height
        )
      };
      event.preventDefault();
      note.classList.add('is-dragging');
      note.setPointerCapture(event.pointerId);
    });

    note.addEventListener('pointermove', (event) => {
      if (!dragState || dragState.note !== note || dragState.pointerId !== event.pointerId) return;
      const limits = getLimits(dragState.baseRect, board.getBoundingClientRect());
      const x = clamp(dragState.offsetX + event.clientX - dragState.pointerX, limits.minX, limits.maxX);
      const y = clamp(dragState.offsetY + event.clientY - dragState.pointerY, limits.minY, limits.maxY);
      note.style.setProperty('--drag-x', `${x}px`);
      note.style.setProperty('--drag-y', `${y}px`);
    });

    const finishDrag = (event) => {
      if (!dragState || dragState.note !== note || dragState.pointerId !== event.pointerId) return;
      dragState = null;
      note.classList.remove('is-dragging');
      if (note.hasPointerCapture(event.pointerId)) note.releasePointerCapture(event.pointerId);
    };
    note.addEventListener('pointerup', finishDrag);
    note.addEventListener('pointercancel', finishDrag);
    note.addEventListener('keydown', (event) => {
      const movements = {
        ArrowLeft: [-8, 0],
        ArrowRight: [8, 0],
        ArrowUp: [0, -8],
        ArrowDown: [0, 8]
      };
      const movement = movements[event.key];
      if (!movement) return;
      event.preventDefault();
      const bounds = note.getBoundingClientRect();
      const offsetX = parseFloat(note.style.getPropertyValue('--drag-x')) || 0;
      const offsetY = parseFloat(note.style.getPropertyValue('--drag-y')) || 0;
      const baseRect = new DOMRect(bounds.left - offsetX, bounds.top - offsetY, bounds.width, bounds.height);
      const limits = getLimits(baseRect, board.getBoundingClientRect());
      note.style.setProperty('--drag-x', `${clamp(offsetX + movement[0], limits.minX, limits.maxX)}px`);
      note.style.setProperty('--drag-y', `${clamp(offsetY + movement[1], limits.minY, limits.maxY)}px`);
    });
  });
}

function initCTAInteractions() {
  initDraggableCards('#cta .cta-notes-board', '.cta-note');
  const copyButton = document.getElementById('ctaCopyEmail');
  const copyLabel = copyButton?.querySelector('span');
  let copyResetTimer = 0;
  copyButton?.addEventListener('click', async () => {
    const email = 'contact@pauxdesign.uk';
    window.clearTimeout(copyResetTimer);
    copyButton.classList.remove('is-copied', 'is-copy-error');
    copyButton.removeAttribute('title');
    copyButton.removeAttribute('aria-label');
    if (copyLabel) copyLabel.textContent = 'Copy email';
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const input = document.createElement('textarea');
        input.value = email;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.append(input);
        try {
          input.select();
          if (!document.execCommand('copy')) throw new Error('Clipboard access is unavailable.');
        } finally {
          input.remove();
        }
      }
      copyButton.classList.add('is-copied');
      if (copyLabel) copyLabel.textContent = 'Copied';
      copyResetTimer = window.setTimeout(() => {
        copyButton.classList.remove('is-copied');
        if (copyLabel) copyLabel.textContent = 'Copy email';
      }, 2000);
    } catch (error) {
      copyButton.classList.add('is-copy-error');
      copyButton.title = `Unable to copy. Email: ${email}`;
      copyButton.setAttribute('aria-label', `Unable to copy email. Address: ${email}`);
      if (copyLabel) copyLabel.textContent = 'Copy failed';
      console.error('Unable to copy the contact email address.', error);
    }
  });
}


initCTAInteractions();
