/* ============================================
   Lovart.ai Canvas Clone - JavaScript
   Full interactivity: toolbar, panels, canvas,
   AI chat, modals, keyboard shortcuts
   ============================================ */

(function() {
  'use strict';

  // ============================================
  // App State
  // ============================================
  const state = {
    activeTool: 'select',
    activeMode: 'talk',
    zoom: 100,
    panX: 0,
    panY: 0,
    isPanning: false,
    panStart: { x: 0, y: 0 },
    elements: [],
    selectedElement: null,
    history: [],
    historyIndex: -1,
    isRightPanelOpen: true,
    isDrawing: false,
    drawStart: { x: 0, y: 0 },
    chatMessages: [],
  };

  // ============================================
  // DOM References
  // ============================================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const elements = {
    loadingContainer: $('#lovart-loading-container'),
    canvasWrapper: $('#canvasWrapper'),
    canvasArea: $('#canvasArea'),
    canvasObjects: $('#canvasObjects'),
    canvasEmptyState: $('#canvasEmptyState'),
    rightPanel: $('#rightPanel'),
    panelToggleBtn: $('#panelToggleBtn'),
    panelCloseBtn: $('#panelCloseBtn'),
    chatMessages: $('#chatMessages'),
    chatInput: $('#chatInput'),
    sendBtn: $('#sendBtn'),
    zoomLevel: $('#zoomLevel'),
    zoomInBtn: $('#zoomInBtn'),
    zoomOutBtn: $('#zoomOutBtn'),
    undoBtn: $('#undoBtn'),
    redoBtn: $('#redoBtn'),
    exportBtn: $('#exportBtn'),
    shareBtn: $('#shareBtn'),
    exportModal: $('#exportModal'),
    exportModalClose: $('#exportModalClose'),
    exportCancelBtn: $('#exportCancelBtn'),
    shareModal: $('#shareModal'),
    shareModalClose: $('#shareModalClose'),
    shareCancelBtn: $('#shareCancelBtn'),
    copyLinkBtn: $('#copyLinkBtn'),
    contextMenu: $('#contextMenu'),
    layersPanel: $('#layersPanel'),
    layersBtn: $('#layersBtn'),
    layersClose: $('#layersClose'),
    layersList: $('#layersList'),
    wallPanel: $('#wallPanel'),
    wallBtn: $('#wallBtn'),
    wallClose: $('#wallClose'),
    bottomBar: $('#bottomBar'),
    toastContainer: $('#toastContainer'),
    projectName: $('#projectName'),
  };

  // ============================================
  // Loading Screen
  // ============================================
  function hideLoading() {
    setTimeout(() => {
      if (elements.loadingContainer) {
        elements.loadingContainer.classList.add('fade-out');
        setTimeout(() => {
          elements.loadingContainer.remove();
        }, 400);
      }
    }, 1200);
  }

  // ============================================
  // Tool Selection
  // ============================================
  function initToolbar() {
    $$('.tool-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tool = btn.dataset.tool;
        if (!tool) return;

        // Special toggles
        if (tool === 'layers') {
          toggleLayersPanel();
          return;
        }
        if (tool === 'wall') {
          toggleWallPanel();
          return;
        }

        setActiveTool(tool);
      });
    });
  }

  function setActiveTool(tool) {
    state.activeTool = tool;
    $$('.tool-btn').forEach(btn => {
      if (btn.dataset.tool === tool) {
        btn.classList.add('active');
      } else if (btn.dataset.tool !== 'layers' && btn.dataset.tool !== 'wall') {
        btn.classList.remove('active');
      }
    });

    // Update cursor
    const cursors = {
      select: 'default',
      hand: 'grab',
      text: 'text',
      shape: 'crosshair',
      pen: 'crosshair',
      image: 'default',
      'ai-generate': 'default',
      'touch-edit': 'crosshair',
    };
    elements.canvasArea.style.cursor = cursors[tool] || 'default';

    // Open AI chat when AI tool selected
    if (tool === 'ai-generate') {
      openRightPanel();
      elements.chatInput.focus();
    }
  }

  // ============================================
  // Right Panel (Chat / Design)
  // ============================================
  function initRightPanel() {
    elements.panelCloseBtn.addEventListener('click', closeRightPanel);
    elements.panelToggleBtn.addEventListener('click', openRightPanel);

    // Panel tabs
    $$('.panel-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const tabName = tab.dataset.tab;
        $$('.panel-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        $$('.panel-content').forEach(c => c.classList.remove('active'));
        $(`.panel-content[data-content="${tabName}"]`).classList.add('active');
      });
    });
  }

  function closeRightPanel() {
    state.isRightPanelOpen = false;
    elements.rightPanel.classList.add('collapsed');
    elements.panelToggleBtn.classList.remove('hidden');
    elements.bottomBar.classList.add('panel-collapsed');
  }

  function openRightPanel() {
    state.isRightPanelOpen = true;
    elements.rightPanel.classList.remove('collapsed');
    elements.panelToggleBtn.classList.add('hidden');
    elements.bottomBar.classList.remove('panel-collapsed');
  }

  // ============================================
  // Mode Selector (Talk / Tab / Tune)
  // ============================================
  function initModeSelector() {
    $$('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;
        state.activeMode = mode;
        $$('.mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        showToast(`Switched to ${mode.charAt(0).toUpperCase() + mode.slice(1)} mode`);
      });
    });
  }

  // ============================================
  // Chat Functionality
  // ============================================
  function initChat() {
    elements.sendBtn.addEventListener('click', sendMessage);
    elements.chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });

    // Auto-resize textarea
    elements.chatInput.addEventListener('input', () => {
      elements.chatInput.style.height = 'auto';
      elements.chatInput.style.height = Math.min(elements.chatInput.scrollHeight, 120) + 'px';
    });

    // Suggestion chips
    $$('.suggestion-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const prompt = chip.dataset.prompt;
        elements.chatInput.value = prompt;
        elements.chatInput.focus();
        elements.chatInput.dispatchEvent(new Event('input'));
      });
    });
  }

  function sendMessage() {
    const text = elements.chatInput.value.trim();
    if (!text) return;

    // Add user message
    addChatMessage('user', text);
    elements.chatInput.value = '';
    elements.chatInput.style.height = 'auto';

    // Simulate AI response
    showTypingIndicator();
    setTimeout(() => {
      removeTypingIndicator();
      generateAIResponse(text);
    }, 1500 + Math.random() * 1500);
  }

  function addChatMessage(role, content, extra) {
    const msg = document.createElement('div');
    msg.className = `chat-message ${role}`;

    const avatarLetter = role === 'user' ? 'U' : 'L';
    msg.innerHTML = `
      <div class="message-avatar">${avatarLetter}</div>
      <div class="message-bubble">${escapeHtml(content)}${extra || ''}</div>
    `;

    elements.chatMessages.appendChild(msg);
    elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
    state.chatMessages.push({ role, content });
  }

  function generateAIResponse(userMessage) {
    // Simulate design generation
    const responses = [
      {
        text: `I'll create that design for you! Here are some options based on your description. You can click on any design to add it to the canvas.`,
        hasGenerations: true,
      },
      {
        text: `Great idea! I've generated several variations for "${userMessage.substring(0, 40)}...". You can use Tab mode to browse through more options, or Tune mode to refine any design.`,
        hasGenerations: true,
      },
      {
        text: `I understand what you're looking for. Let me create some design concepts for you. Here are the initial results:`,
        hasGenerations: true,
      },
    ];

    const response = responses[Math.floor(Math.random() * responses.length)];

    let extra = '';
    if (response.hasGenerations) {
      extra = `
        <div class="generation-grid">
          ${[1,2,3,4].map(i => `
            <div class="generation-card" data-gen="${i}" onclick="window.addGenerationToCanvas(${i})">
              <div class="gen-placeholder" style="background: linear-gradient(${45 + i * 30}deg, ${getRandomColor()}, ${getRandomColor()})"></div>
              <div class="add-to-canvas">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    addChatMessage('assistant', response.text, extra);

    // Enable undo after generation
    elements.undoBtn.disabled = false;
    updateCanvasEmptyState();
  }

  function showTypingIndicator() {
    const typing = document.createElement('div');
    typing.className = 'chat-message assistant';
    typing.id = 'typingIndicator';
    typing.innerHTML = `
      <div class="message-avatar">L</div>
      <div class="message-bubble">
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    `;
    elements.chatMessages.appendChild(typing);
    elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
  }

  function removeTypingIndicator() {
    const typing = $('#typingIndicator');
    if (typing) typing.remove();
  }

  // ============================================
  // Canvas Interactions
  // ============================================
  function initCanvas() {
    const canvas = elements.canvasArea;

    // Mouse events
    canvas.addEventListener('mousedown', onCanvasMouseDown);
    canvas.addEventListener('mousemove', onCanvasMouseMove);
    canvas.addEventListener('mouseup', onCanvasMouseUp);
    canvas.addEventListener('wheel', onCanvasWheel, { passive: false });
    canvas.addEventListener('contextmenu', onContextMenu);

    // Click to deselect
    canvas.addEventListener('click', (e) => {
      if (e.target === canvas || e.target.classList.contains('canvas-grid')) {
        deselectAll();
        hideContextMenu();
      }
    });
  }

  function onCanvasMouseDown(e) {
    if (e.button === 1 || (e.button === 0 && state.activeTool === 'hand')) {
      // Pan
      state.isPanning = true;
      state.panStart = { x: e.clientX - state.panX, y: e.clientY - state.panY };
      elements.canvasArea.style.cursor = 'grabbing';
      e.preventDefault();
    } else if (e.button === 0 && (state.activeTool === 'shape' || state.activeTool === 'text')) {
      // Draw shape or place text
      const rect = elements.canvasArea.getBoundingClientRect();
      state.isDrawing = true;
      state.drawStart = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  }

  function onCanvasMouseMove(e) {
    if (state.isPanning) {
      state.panX = e.clientX - state.panStart.x;
      state.panY = e.clientY - state.panStart.y;
      elements.canvasObjects.style.transform = `translate(${state.panX}px, ${state.panY}px)`;
    }

    if (state.isDrawing && state.activeTool === 'shape') {
      // Draw selection box preview
      const rect = elements.canvasArea.getBoundingClientRect();
      const currentX = e.clientX - rect.left;
      const currentY = e.clientY - rect.top;

      let selBox = $('#selectionBox');
      if (!selBox) {
        selBox = document.createElement('div');
        selBox.id = 'selectionBox';
        selBox.className = 'selection-box';
        elements.canvasArea.appendChild(selBox);
      }

      const x = Math.min(state.drawStart.x, currentX);
      const y = Math.min(state.drawStart.y, currentY);
      const w = Math.abs(currentX - state.drawStart.x);
      const h = Math.abs(currentY - state.drawStart.y);

      selBox.style.left = x + 'px';
      selBox.style.top = y + 'px';
      selBox.style.width = w + 'px';
      selBox.style.height = h + 'px';
    }
  }

  function onCanvasMouseUp(e) {
    if (state.isPanning) {
      state.isPanning = false;
      elements.canvasArea.style.cursor = state.activeTool === 'hand' ? 'grab' : 'default';
    }

    if (state.isDrawing) {
      state.isDrawing = false;
      const selBox = $('#selectionBox');

      if (state.activeTool === 'shape' && selBox) {
        const x = parseInt(selBox.style.left);
        const y = parseInt(selBox.style.top);
        const w = parseInt(selBox.style.width);
        const h = parseInt(selBox.style.height);

        if (w > 5 && h > 5) {
          addCanvasElement('rect', { x, y, width: w, height: h, fill: getRandomColor() });
        }
        selBox.remove();
      } else if (state.activeTool === 'text') {
        const rect = elements.canvasArea.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        addCanvasElement('text', { x, y, text: 'Double-click to edit', fontSize: 16, color: '#191e26' });
      }
    }
  }

  function onCanvasWheel(e) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -5 : 5;
    setZoom(state.zoom + delta);
  }

  // ============================================
  // Canvas Elements
  // ============================================
  function addCanvasElement(type, props) {
    const id = 'el_' + Date.now();
    const element = { id, type, ...props };
    state.elements.push(element);

    renderCanvasElement(element);
    addToHistory('add', element);
    updateLayersList();
    updateCanvasEmptyState();
    elements.undoBtn.disabled = false;
  }

  function renderCanvasElement(el) {
    const div = document.createElement('div');
    div.className = 'canvas-element';
    div.dataset.id = el.id;
    div.style.left = el.x + 'px';
    div.style.top = el.y + 'px';

    if (el.type === 'rect') {
      div.style.width = el.width + 'px';
      div.style.height = el.height + 'px';
      div.style.background = el.fill || '#e5e6ec';
      div.style.borderRadius = '4px';
    } else if (el.type === 'text') {
      div.style.padding = '4px 8px';
      div.style.fontSize = (el.fontSize || 16) + 'px';
      div.style.color = el.color || '#191e26';
      div.style.minWidth = '40px';
      div.style.whiteSpace = 'nowrap';
      div.textContent = el.text || 'Text';
    } else if (el.type === 'image') {
      div.style.width = (el.width || 200) + 'px';
      div.style.height = (el.height || 200) + 'px';
      div.style.background = el.fill || 'linear-gradient(135deg, #e5e6ec, #c1c5cc)';
      div.style.borderRadius = '8px';
    }

    // Resize handles
    ['nw', 'ne', 'sw', 'se'].forEach(pos => {
      const handle = document.createElement('div');
      handle.className = `resize-handle ${pos}`;
      handle.style.display = 'none';
      div.appendChild(handle);
    });

    // Make draggable
    div.addEventListener('mousedown', (e) => {
      if (state.activeTool !== 'select' && state.activeTool !== 'hand') return;
      e.stopPropagation();
      selectElement(el.id);
      startDrag(e, div, el);
    });

    // Double-click to edit text
    if (el.type === 'text') {
      div.addEventListener('dblclick', () => {
        div.contentEditable = true;
        div.focus();
        div.addEventListener('blur', () => {
          div.contentEditable = false;
          el.text = div.textContent;
        }, { once: true });
      });
    }

    elements.canvasObjects.appendChild(div);
  }

  function selectElement(id) {
    deselectAll();
    const div = $(`.canvas-element[data-id="${id}"]`);
    if (div) {
      div.classList.add('selected');
      div.querySelectorAll('.resize-handle').forEach(h => h.style.display = 'block');
      state.selectedElement = id;

      // Update design panel
      const el = state.elements.find(e => e.id === id);
      if (el) updateDesignPanel(el);
    }
  }

  function deselectAll() {
    $$('.canvas-element.selected').forEach(el => {
      el.classList.remove('selected');
      el.querySelectorAll('.resize-handle').forEach(h => h.style.display = 'none');
    });
    state.selectedElement = null;
  }

  function startDrag(e, div, el) {
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = el.x;
    const origY = el.y;

    function onMove(e2) {
      const dx = e2.clientX - startX;
      const dy = e2.clientY - startY;
      el.x = origX + dx;
      el.y = origY + dy;
      div.style.left = el.x + 'px';
      div.style.top = el.y + 'px';
    }

    function onUp() {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    }

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }

  function deleteSelected() {
    if (!state.selectedElement) return;
    const div = $(`.canvas-element[data-id="${state.selectedElement}"]`);
    if (div) div.remove();
    state.elements = state.elements.filter(e => e.id !== state.selectedElement);
    state.selectedElement = null;
    updateLayersList();
    updateCanvasEmptyState();
    showToast('Element deleted');
  }

  // ============================================
  // Design Panel Updates
  // ============================================
  function updateDesignPanel(el) {
    // Switch to design tab
    $$('.panel-tab').forEach(t => t.classList.remove('active'));
    $$('.panel-tab[data-tab="design"]').forEach(t => t.classList.add('active'));
    $$('.panel-content').forEach(c => c.classList.remove('active'));
    $('.panel-content[data-content="design"]').classList.add('active');
  }

  // ============================================
  // Zoom Controls
  // ============================================
  function initZoom() {
    elements.zoomInBtn.addEventListener('click', () => setZoom(state.zoom + 10));
    elements.zoomOutBtn.addEventListener('click', () => setZoom(state.zoom - 10));
  }

  function setZoom(value) {
    state.zoom = Math.max(10, Math.min(400, value));
    elements.zoomLevel.textContent = state.zoom + '%';
    const scale = state.zoom / 100;
    elements.canvasObjects.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${scale})`;
  }

  // ============================================
  // History (Undo/Redo)
  // ============================================
  function initHistory() {
    elements.undoBtn.addEventListener('click', undo);
    elements.redoBtn.addEventListener('click', redo);
  }

  function addToHistory(action, data) {
    state.history = state.history.slice(0, state.historyIndex + 1);
    state.history.push({ action, data: JSON.parse(JSON.stringify(data)) });
    state.historyIndex = state.history.length - 1;
    updateHistoryButtons();
  }

  function undo() {
    if (state.historyIndex < 0) return;
    const entry = state.history[state.historyIndex];
    if (entry.action === 'add') {
      const div = $(`.canvas-element[data-id="${entry.data.id}"]`);
      if (div) div.remove();
      state.elements = state.elements.filter(e => e.id !== entry.data.id);
    }
    state.historyIndex--;
    updateHistoryButtons();
    updateLayersList();
    updateCanvasEmptyState();
    showToast('Undo');
  }

  function redo() {
    if (state.historyIndex >= state.history.length - 1) return;
    state.historyIndex++;
    const entry = state.history[state.historyIndex];
    if (entry.action === 'add') {
      state.elements.push(entry.data);
      renderCanvasElement(entry.data);
    }
    updateHistoryButtons();
    updateLayersList();
    updateCanvasEmptyState();
    showToast('Redo');
  }

  function updateHistoryButtons() {
    elements.undoBtn.disabled = state.historyIndex < 0;
    elements.redoBtn.disabled = state.historyIndex >= state.history.length - 1;
  }

  // ============================================
  // Context Menu
  // ============================================
  function onContextMenu(e) {
    e.preventDefault();
    elements.contextMenu.classList.remove('hidden');
    elements.contextMenu.style.left = e.clientX + 'px';
    elements.contextMenu.style.top = e.clientY + 'px';
  }

  function hideContextMenu() {
    elements.contextMenu.classList.add('hidden');
  }

  function initContextMenu() {
    document.addEventListener('click', hideContextMenu);

    $$('.context-item').forEach(item => {
      item.addEventListener('click', () => {
        const action = item.dataset.action;
        switch (action) {
          case 'copy':
            showToast('Copied to clipboard');
            break;
          case 'paste':
            showToast('Pasted');
            break;
          case 'duplicate':
            if (state.selectedElement) {
              const el = state.elements.find(e => e.id === state.selectedElement);
              if (el) {
                const dup = { ...el, id: 'el_' + Date.now(), x: el.x + 20, y: el.y + 20 };
                state.elements.push(dup);
                renderCanvasElement(dup);
                updateLayersList();
                showToast('Duplicated');
              }
            }
            break;
          case 'delete':
            deleteSelected();
            break;
        }
        hideContextMenu();
      });
    });
  }

  // ============================================
  // Modals
  // ============================================
  function initModals() {
    // Export
    elements.exportBtn.addEventListener('click', () => {
      elements.exportModal.classList.remove('hidden');
    });
    elements.exportModalClose.addEventListener('click', () => {
      elements.exportModal.classList.add('hidden');
    });
    elements.exportCancelBtn.addEventListener('click', () => {
      elements.exportModal.classList.add('hidden');
    });

    // Share
    elements.shareBtn.addEventListener('click', () => {
      elements.shareModal.classList.remove('hidden');
    });
    elements.shareModalClose.addEventListener('click', () => {
      elements.shareModal.classList.add('hidden');
    });
    elements.shareCancelBtn.addEventListener('click', () => {
      elements.shareModal.classList.add('hidden');
    });

    // Copy link
    elements.copyLinkBtn.addEventListener('click', () => {
      const input = $('.share-link-input');
      input.select();
      document.execCommand('copy');
      showToast('Link copied!', 'success');
    });

    // Close modals on overlay click
    $$('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.add('hidden');
        }
      });
    });

    // Export format buttons
    $$('.export-format-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.export-format-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Quality slider
    const qualitySlider = $('.quality-slider');
    const qualityValue = $('.quality-value');
    if (qualitySlider && qualityValue) {
      qualitySlider.addEventListener('input', () => {
        qualityValue.textContent = qualitySlider.value + '%';
      });
    }
  }

  // ============================================
  // Layers Panel
  // ============================================
  function toggleLayersPanel() {
    elements.layersPanel.classList.toggle('hidden');
    elements.wallPanel.classList.add('hidden');
    if (!elements.layersPanel.classList.contains('hidden')) {
      elements.layersBtn.classList.add('active');
    } else {
      elements.layersBtn.classList.remove('active');
    }
  }

  function updateLayersList() {
    const list = elements.layersList;
    if (state.elements.length === 0) {
      list.innerHTML = '<div class="layer-empty">No layers yet</div>';
      return;
    }

    list.innerHTML = state.elements.map((el, i) => `
      <div class="layer-item ${el.id === state.selectedElement ? 'selected' : ''}" data-id="${el.id}">
        <div class="layer-icon">
          ${el.type === 'rect' ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>' :
            el.type === 'text' ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9.5" y1="20" x2="14.5" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>' :
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>'}
        </div>
        <span class="layer-name">${el.type.charAt(0).toUpperCase() + el.type.slice(1)} ${i + 1}</span>
        <div class="layer-visibility">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </div>
      </div>
    `).join('');

    // Layer click handlers
    list.querySelectorAll('.layer-item').forEach(item => {
      item.addEventListener('click', () => {
        selectElement(item.dataset.id);
      });
    });
  }

  // ============================================
  // Wall / Gallery Panel
  // ============================================
  function toggleWallPanel() {
    elements.wallPanel.classList.toggle('hidden');
    elements.layersPanel.classList.add('hidden');
    if (!elements.wallPanel.classList.contains('hidden')) {
      elements.wallBtn.classList.add('active');
    } else {
      elements.wallBtn.classList.remove('active');
    }
  }

  // Close panels
  function initPanelCloses() {
    elements.layersClose.addEventListener('click', () => {
      elements.layersPanel.classList.add('hidden');
      elements.layersBtn.classList.remove('active');
    });
    elements.wallClose.addEventListener('click', () => {
      elements.wallPanel.classList.add('hidden');
      elements.wallBtn.classList.remove('active');
    });
  }

  // ============================================
  // Project Name Edit
  // ============================================
  function initProjectName() {
    elements.projectName.addEventListener('click', () => {
      const textEl = elements.projectName.querySelector('.project-name-text');
      const currentName = textEl.textContent;
      const input = document.createElement('input');
      input.type = 'text';
      input.value = currentName;
      input.className = 'project-name-input';
      input.style.cssText = 'border:1px solid #0ca0eb;border-radius:4px;padding:2px 8px;font-size:13px;font-weight:500;outline:none;width:160px;';

      textEl.replaceWith(input);
      input.focus();
      input.select();

      const finish = () => {
        const newName = input.value.trim() || 'Untitled Project';
        const newText = document.createElement('span');
        newText.className = 'project-name-text';
        newText.textContent = newName;
        input.replaceWith(newText);
      };

      input.addEventListener('blur', finish);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') finish();
        if (e.key === 'Escape') {
          input.value = currentName;
          finish();
        }
      });
    });
  }

  // ============================================
  // Keyboard Shortcuts
  // ============================================
  function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Don't handle when typing in input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;

      const key = e.key.toLowerCase();

      // Tool shortcuts
      if (key === 'v') setActiveTool('select');
      if (key === 'h') setActiveTool('hand');
      if (key === 't') setActiveTool('text');
      if (key === 'r') setActiveTool('shape');
      if (key === 'p') setActiveTool('pen');

      // Delete
      if (key === 'delete' || key === 'backspace') {
        deleteSelected();
      }

      // Undo / Redo
      if ((e.ctrlKey || e.metaKey) && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }

      // Duplicate
      if ((e.ctrlKey || e.metaKey) && key === 'd') {
        e.preventDefault();
        if (state.selectedElement) {
          const el = state.elements.find(e2 => e2.id === state.selectedElement);
          if (el) {
            const dup = { ...el, id: 'el_' + Date.now(), x: el.x + 20, y: el.y + 20 };
            state.elements.push(dup);
            renderCanvasElement(dup);
            addToHistory('add', dup);
            updateLayersList();
            showToast('Duplicated');
          }
        }
      }

      // Zoom
      if ((e.ctrlKey || e.metaKey) && (key === '=' || key === '+')) {
        e.preventDefault();
        setZoom(state.zoom + 10);
      }
      if ((e.ctrlKey || e.metaKey) && key === '-') {
        e.preventDefault();
        setZoom(state.zoom - 10);
      }
      if ((e.ctrlKey || e.metaKey) && key === '0') {
        e.preventDefault();
        setZoom(100);
        state.panX = 0;
        state.panY = 0;
        elements.canvasObjects.style.transform = 'none';
      }

      // Escape
      if (key === 'escape') {
        deselectAll();
        hideContextMenu();
        $$('.modal-overlay').forEach(m => m.classList.add('hidden'));
        elements.layersPanel.classList.add('hidden');
        elements.wallPanel.classList.add('hidden');
        elements.layersBtn.classList.remove('active');
        elements.wallBtn.classList.remove('active');
      }

      // Space for hand tool
      if (key === ' ' && !state.isPanning) {
        e.preventDefault();
        setActiveTool('hand');
      }
    });

    // Space key up -> back to select
    document.addEventListener('keyup', (e) => {
      if (e.key === ' ') {
        setActiveTool('select');
      }
    });
  }

  // ============================================
  // Canvas Empty State
  // ============================================
  function updateCanvasEmptyState() {
    if (state.elements.length > 0 || state.chatMessages.length > 0) {
      elements.canvasEmptyState.style.display = 'none';
    } else {
      elements.canvasEmptyState.style.display = 'block';
    }
  }

  // ============================================
  // Add Generation to Canvas (global)
  // ============================================
  window.addGenerationToCanvas = function(genIndex) {
    const x = 100 + Math.random() * 300;
    const y = 100 + Math.random() * 200;
    const colors = ['#0ca0eb', '#2ee8c7', '#722ed1', '#f9b959', '#ff5263', '#14ae5c'];
    const c1 = colors[Math.floor(Math.random() * colors.length)];
    const c2 = colors[Math.floor(Math.random() * colors.length)];

    addCanvasElement('image', {
      x,
      y,
      width: 220,
      height: 220,
      fill: `linear-gradient(${135 + genIndex * 45}deg, ${c1}, ${c2})`,
    });

    showToast('Added to canvas', 'success');
  };

  // ============================================
  // Toast Notifications
  // ============================================
  function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast ${type || ''}`;
    toast.textContent = message;
    elements.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 300);
    }, 2000);
  }

  // ============================================
  // Utility Functions
  // ============================================
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function getRandomColor() {
    const palette = [
      '#0ca0eb', '#2ee8c7', '#722ed1', '#f9b959', '#ff5263',
      '#14ae5c', '#3d9bff', '#9254de', '#ff922b', '#51cf66',
      '#e64980', '#15aabf', '#7950f2', '#fab005', '#228be6',
    ];
    return palette[Math.floor(Math.random() * palette.length)];
  }

  // ============================================
  // Drag & Drop Image Upload
  // ============================================
  function initDragDrop() {
    const wrapper = elements.canvasWrapper;

    wrapper.addEventListener('dragover', (e) => {
      e.preventDefault();
      wrapper.style.outline = '2px dashed #0ca0eb';
      wrapper.style.outlineOffset = '-4px';
    });

    wrapper.addEventListener('dragleave', () => {
      wrapper.style.outline = '';
      wrapper.style.outlineOffset = '';
    });

    wrapper.addEventListener('drop', (e) => {
      e.preventDefault();
      wrapper.style.outline = '';
      wrapper.style.outlineOffset = '';

      const files = e.dataTransfer.files;
      if (files.length > 0 && files[0].type.startsWith('image/')) {
        const rect = elements.canvasArea.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        addCanvasElement('image', {
          x,
          y,
          width: 200,
          height: 200,
          fill: 'linear-gradient(135deg, #e5e6ec, #c1c5cc)',
        });

        showToast('Image added to canvas', 'success');
      }
    });
  }

  // ============================================
  // Initialize Everything
  // ============================================
  function init() {
    hideLoading();
    initToolbar();
    initRightPanel();
    initModeSelector();
    initChat();
    initCanvas();
    initZoom();
    initHistory();
    initContextMenu();
    initModals();
    initPanelCloses();
    initProjectName();
    initKeyboardShortcuts();
    initDragDrop();
  }

  // Start app
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
