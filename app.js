/* ============================================
   TapNow - Node-Based AI Workflow Editor
   Complete JavaScript Application
   ============================================ */

(function () {
  'use strict';

  // ============================================
  // SVG Icons (reusable)
  // ============================================
  const ICONS = {
    photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    upscale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    removeBg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 3l18 18"/><path d="M8 3v4h4"/><path d="M12 17v4h-4"/></svg>',
    stylize: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>',
    input: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    output: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    delete: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    imgToVideo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="14" height="12" rx="2"/><polygon points="22 7 18 10 22 13 22 7"/><circle cx="7" cy="8" r="1.5"/><polyline points="16 13 12 9 4 16"/></svg>',
  };

  // ============================================
  // Node Type Registry
  // ============================================
  const NODE_TYPES = {
    // --- Photo Generation ---
    'generate-photo': {
      name: 'Generate Photo',
      category: 'photo',
      icon: ICONS.photo,
      description: 'Generate images using AI models',
      inputs: [],
      outputs: [{ id: 'image', label: 'Image', type: 'image' }],
      defaults: {
        model: 'flux-pro-1.1',
        prompt: '',
        negativePrompt: '',
        aspectRatio: '1:1',
        steps: 30,
        seed: '',
      },
      models: [
        { id: 'flux-pro-1.1', name: 'Flux Pro 1.1' },
        { id: 'stable-diffusion-xl', name: 'Stable Diffusion XL' },
        { id: 'midjourney-v6', name: 'Midjourney v6' },
      ],
    },
    'generate-photo-from-image': {
      name: 'Image to Image',
      category: 'photo',
      icon: ICONS.photo,
      description: 'Generate variations from an input image',
      inputs: [{ id: 'image', label: 'Image', type: 'image' }],
      outputs: [{ id: 'image', label: 'Image', type: 'image' }],
      defaults: {
        model: 'flux-pro-1.1',
        prompt: '',
        strength: 0.7,
        aspectRatio: '1:1',
        steps: 30,
      },
      models: [
        { id: 'flux-pro-1.1', name: 'Flux Pro 1.1' },
        { id: 'stable-diffusion-xl', name: 'Stable Diffusion XL' },
      ],
    },

    // --- Video Generation ---
    'generate-video': {
      name: 'Generate Video',
      category: 'video',
      icon: ICONS.video,
      description: 'Generate video from text prompt',
      inputs: [],
      outputs: [{ id: 'video', label: 'Video', type: 'video' }],
      defaults: {
        model: 'runway-gen3',
        prompt: '',
        duration: 4,
        aspectRatio: '16:9',
        fps: 24,
      },
      models: [
        { id: 'runway-gen3', name: 'Runway Gen-3 Alpha' },
        { id: 'kling-ai', name: 'Kling AI 1.5' },
        { id: 'pika-v2', name: 'Pika v2.0' },
      ],
    },
    'image-to-video': {
      name: 'Image to Video',
      category: 'video',
      icon: ICONS.imgToVideo,
      description: 'Animate a still image into video',
      inputs: [{ id: 'image', label: 'Image', type: 'image' }],
      outputs: [{ id: 'video', label: 'Video', type: 'video' }],
      defaults: {
        model: 'runway-gen3',
        prompt: '',
        duration: 4,
        motionStrength: 5,
      },
      models: [
        { id: 'runway-gen3', name: 'Runway Gen-3 Alpha' },
        { id: 'kling-ai', name: 'Kling AI 1.5' },
      ],
    },

    // --- Editing ---
    'upscale': {
      name: 'Upscale',
      category: 'edit',
      icon: ICONS.upscale,
      description: 'Upscale image to higher resolution',
      inputs: [{ id: 'image', label: 'Image', type: 'image' }],
      outputs: [{ id: 'image', label: 'Image', type: 'image' }],
      defaults: {
        scale: '2x',
        model: 'real-esrgan',
      },
      models: [
        { id: 'real-esrgan', name: 'Real-ESRGAN' },
        { id: 'topaz-ai', name: 'Topaz AI' },
      ],
    },
    'remove-bg': {
      name: 'Remove Background',
      category: 'edit',
      icon: ICONS.removeBg,
      description: 'Remove image background',
      inputs: [{ id: 'image', label: 'Image', type: 'image' }],
      outputs: [{ id: 'image', label: 'Image', type: 'image' }],
      defaults: {
        model: 'rembg',
        outputFormat: 'png',
      },
      models: [
        { id: 'rembg', name: 'RemBG' },
        { id: 'photoroom', name: 'PhotoRoom AI' },
      ],
    },
    'style-transfer': {
      name: 'Style Transfer',
      category: 'edit',
      icon: ICONS.stylize,
      description: 'Apply artistic style to an image',
      inputs: [
        { id: 'image', label: 'Image', type: 'image' },
        { id: 'style', label: 'Style Ref', type: 'image' },
      ],
      outputs: [{ id: 'image', label: 'Image', type: 'image' }],
      defaults: {
        strength: 0.8,
        style: 'anime',
      },
    },

    // --- Input/Output ---
    'image-input': {
      name: 'Image Input',
      category: 'input',
      icon: ICONS.input,
      description: 'Upload or provide an input image',
      inputs: [],
      outputs: [{ id: 'image', label: 'Image', type: 'image' }],
      defaults: {
        source: 'upload',
      },
    },
    'save-output': {
      name: 'Save Output',
      category: 'output',
      icon: ICONS.output,
      description: 'Save the result to your library',
      inputs: [{ id: 'media', label: 'Media', type: 'any' }],
      outputs: [],
      defaults: {
        format: 'png',
        quality: 90,
      },
    },
  };

  // Aspect ratio dimensions for preview sizing
  const ASPECT_RATIOS = {
    '1:1': { w: 1, h: 1 },
    '16:9': { w: 16, h: 9 },
    '9:16': { w: 9, h: 16 },
    '4:3': { w: 4, h: 3 },
    '3:4': { w: 3, h: 4 },
    '3:2': { w: 3, h: 2 },
    '2:3': { w: 2, h: 3 },
  };

  // ============================================
  // App State
  // ============================================
  const state = {
    nodes: [],
    connections: [],
    selectedNodeId: null,
    selectedConnectionId: null,

    // Canvas transform
    zoom: 1,
    panX: 0,
    panY: 0,

    // Interaction state
    isPanning: false,
    panStartMouse: { x: 0, y: 0 },
    panStartOffset: { x: 0, y: 0 },

    isDraggingNode: false,
    dragNodeId: null,
    dragOffset: { x: 0, y: 0 },

    isConnecting: false,
    connectFrom: null, // { nodeId, portId, portType, x, y }

    // History
    history: [],
    historyIndex: -1,

    // UI
    addNodePanelOpen: false,
    settingsPanelOpen: false,

    // Counter for unique IDs
    nodeCounter: 0,
    connectionCounter: 0,
  };

  // ============================================
  // DOM References
  // ============================================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const dom = {
    loadingScreen: $('#loadingScreen'),
    canvasContainer: $('#canvasContainer'),
    canvasGrid: $('#canvasGrid'),
    nodesLayer: $('#nodesLayer'),
    connectionsSvg: $('#connectionsSvg'),
    tempConnectionSvg: $('#tempConnectionSvg'),
    tempConnectionLine: $('#tempConnectionLine'),
    canvasEmpty: $('#canvasEmpty'),
    addNodeFab: $('#addNodeFab'),
    addNodePanel: $('#addNodePanel'),
    addNodePanelClose: $('#addNodePanelClose'),
    addNodePanelBody: $('#addNodePanelBody'),
    nodeSearchInput: $('#nodeSearchInput'),
    settingsPanel: $('#settingsPanel'),
    settingsPanelClose: $('#settingsPanelClose'),
    spTitle: $('#spTitle'),
    spBody: $('#spBody'),
    ctxMenu: $('#ctxMenu'),
    zoomLabel: $('#zoomLabel'),
    zoomInBtn: $('#zoomInBtn'),
    zoomOutBtn: $('#zoomOutBtn'),
    fitViewBtn: $('#fitViewBtn'),
    undoBtn: $('#undoBtn'),
    redoBtn: $('#redoBtn'),
    runBtn: $('#runBtn'),
    toastContainer: $('#toastContainer'),
  };

  // ============================================
  // Loading
  // ============================================
  function hideLoading() {
    setTimeout(() => {
      if (dom.loadingScreen) {
        dom.loadingScreen.classList.add('fade-out');
        setTimeout(() => dom.loadingScreen.remove(), 400);
      }
    }, 800);
  }

  // ============================================
  // Canvas Transform
  // ============================================
  function updateCanvasTransform() {
    const t = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
    dom.nodesLayer.style.transform = t;
    dom.connectionsSvg.style.transform = t;
    dom.tempConnectionSvg.style.transform = t;

    // Update grid
    const size = 24 * state.zoom;
    const ox = state.panX % size;
    const oy = state.panY % size;
    dom.canvasGrid.style.backgroundSize = `${size}px ${size}px`;
    dom.canvasGrid.style.backgroundPosition = `${ox}px ${oy}px`;

    dom.zoomLabel.textContent = Math.round(state.zoom * 100) + '%';
  }

  function setZoom(newZoom, centerX, centerY) {
    const clamped = Math.max(0.1, Math.min(3, newZoom));
    if (centerX !== undefined && centerY !== undefined) {
      // Zoom toward a point
      const ratio = clamped / state.zoom;
      state.panX = centerX - (centerX - state.panX) * ratio;
      state.panY = centerY - (centerY - state.panY) * ratio;
    }
    state.zoom = clamped;
    updateCanvasTransform();
  }

  function screenToCanvas(sx, sy) {
    const rect = dom.canvasContainer.getBoundingClientRect();
    return {
      x: (sx - rect.left - state.panX) / state.zoom,
      y: (sy - rect.top - state.panY) / state.zoom,
    };
  }

  // ============================================
  // Node CRUD
  // ============================================
  function createNode(type, x, y) {
    const def = NODE_TYPES[type];
    if (!def) return null;

    state.nodeCounter++;
    const node = {
      id: 'node_' + state.nodeCounter + '_' + Date.now(),
      type,
      x: x || 200,
      y: y || 200,
      data: { ...def.defaults },
    };

    state.nodes.push(node);
    renderNode(node);
    updateEmptyState();
    saveHistory();
    return node;
  }

  function deleteNode(nodeId) {
    // Remove connections
    state.connections = state.connections.filter(
      (c) => c.fromNodeId !== nodeId && c.toNodeId !== nodeId
    );
    // Remove node
    state.nodes = state.nodes.filter((n) => n.id !== nodeId);

    // Remove DOM
    const el = dom.nodesLayer.querySelector(`[data-node-id="${nodeId}"]`);
    if (el) el.remove();

    if (state.selectedNodeId === nodeId) {
      state.selectedNodeId = null;
      closeSettingsPanel();
    }

    renderAllConnections();
    updateEmptyState();
    saveHistory();
    showToast('Node deleted');
  }

  function duplicateNode(nodeId) {
    const orig = state.nodes.find((n) => n.id === nodeId);
    if (!orig) return;

    const node = createNode(orig.type, orig.x + 40, orig.y + 40);
    if (node) {
      node.data = JSON.parse(JSON.stringify(orig.data));
      // Re-render to update controls
      const el = dom.nodesLayer.querySelector(`[data-node-id="${node.id}"]`);
      if (el) el.remove();
      renderNode(node);
      selectNode(node.id);
      showToast('Node duplicated');
    }
  }

  function disconnectAllFromNode(nodeId) {
    state.connections = state.connections.filter(
      (c) => c.fromNodeId !== nodeId && c.toNodeId !== nodeId
    );
    renderAllConnections();
    updatePortStates();
    showToast('All connections removed');
    saveHistory();
  }

  // ============================================
  // Node Rendering
  // ============================================
  function renderNode(node) {
    const def = NODE_TYPES[node.type];
    if (!def) return;

    const div = document.createElement('div');
    div.className = 'node';
    div.dataset.nodeId = node.id;
    div.dataset.category = def.category;
    div.style.left = node.x + 'px';
    div.style.top = node.y + 'px';

    // Build HTML
    let html = '';

    // Header
    html += `<div class="node-header">
      <div class="node-header-icon">${def.icon}</div>
      <div class="node-header-title">${def.name}</div>
      <div class="node-header-actions">
        <button class="node-action-btn node-delete-btn" title="Delete">${ICONS.delete}</button>
      </div>
    </div>`;

    // Body with controls
    html += '<div class="node-body">';
    html += buildNodeControls(node, def);
    html += '</div>';

    // Footer with status
    html += `<div class="node-footer">
      <div class="node-status">
        <div class="node-status-dot ready"></div>
        <span>Ready</span>
      </div>
    </div>`;

    div.innerHTML = html;

    // Add ports
    addPorts(div, node, def);

    // Event listeners
    setupNodeEvents(div, node);

    dom.nodesLayer.appendChild(div);
  }

  function buildNodeControls(node, def) {
    let html = '';

    // Model selector (if node has models)
    if (def.models && def.models.length > 0) {
      html += `<div class="node-control">
        <div class="node-control-label">Model</div>
        <select class="node-control-select" data-field="model">
          ${def.models.map((m) => `<option value="${m.id}" ${node.data.model === m.id ? 'selected' : ''}>${m.name}</option>`).join('')}
        </select>
      </div>`;
    }

    // Prompt (for generation nodes)
    if ('prompt' in node.data) {
      html += `<div class="node-control">
        <div class="node-control-label">Prompt</div>
        <textarea class="node-control-textarea" data-field="prompt" placeholder="Describe what you want...">${node.data.prompt || ''}</textarea>
      </div>`;
    }

    // Negative prompt
    if ('negativePrompt' in node.data) {
      html += `<div class="node-control">
        <div class="node-control-label">Negative Prompt</div>
        <textarea class="node-control-textarea" data-field="negativePrompt" placeholder="What to avoid..." style="min-height:40px">${node.data.negativePrompt || ''}</textarea>
      </div>`;
    }

    // Aspect Ratio
    if ('aspectRatio' in node.data) {
      const ratios = node.type.includes('video')
        ? ['16:9', '9:16', '1:1']
        : ['1:1', '16:9', '9:16', '4:3', '3:4'];

      html += `<div class="node-control">
        <div class="node-control-label">Aspect Ratio</div>
        <div class="aspect-ratio-group">
          ${ratios.map((r) => {
            const ar = ASPECT_RATIOS[r];
            const iw = Math.round(10 * (ar.w / Math.max(ar.w, ar.h)));
            const ih = Math.round(10 * (ar.h / Math.max(ar.w, ar.h)));
            return `<button class="aspect-ratio-btn ${node.data.aspectRatio === r ? 'active' : ''}" data-ratio="${r}">
              <span class="ar-icon" style="width:${iw}px;height:${ih}px"></span>
              ${r}
            </button>`;
          }).join('')}
        </div>
      </div>`;

      // Preview that changes with aspect ratio
      const ar = ASPECT_RATIOS[node.data.aspectRatio] || { w: 1, h: 1 };
      const previewW = 252; // node body width approx
      const previewH = Math.round(previewW * (ar.h / ar.w));
      const clampedH = Math.max(80, Math.min(350, previewH));

      html += `<div class="node-preview" style="height:${clampedH}px" data-preview>
        <div class="node-preview-placeholder">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
          </svg>
          <span>${node.data.aspectRatio}</span>
        </div>
      </div>`;
    }

    // Steps (slider)
    if ('steps' in node.data) {
      html += `<div class="node-control">
        <div class="node-control-label">Steps</div>
        <div class="node-control-slider">
          <input type="range" min="1" max="100" value="${node.data.steps}" data-field="steps" />
          <span class="slider-value">${node.data.steps}</span>
        </div>
      </div>`;
    }

    // Strength (slider)
    if ('strength' in node.data) {
      html += `<div class="node-control">
        <div class="node-control-label">Strength</div>
        <div class="node-control-slider">
          <input type="range" min="0" max="100" value="${Math.round(node.data.strength * 100)}" data-field="strength" />
          <span class="slider-value">${Math.round(node.data.strength * 100)}%</span>
        </div>
      </div>`;
    }

    // Motion strength
    if ('motionStrength' in node.data) {
      html += `<div class="node-control">
        <div class="node-control-label">Motion Strength</div>
        <div class="node-control-slider">
          <input type="range" min="1" max="10" value="${node.data.motionStrength}" data-field="motionStrength" />
          <span class="slider-value">${node.data.motionStrength}</span>
        </div>
      </div>`;
    }

    // Duration
    if ('duration' in node.data) {
      html += `<div class="node-control">
        <div class="node-control-label">Duration (sec)</div>
        <div class="node-control-slider">
          <input type="range" min="2" max="16" value="${node.data.duration}" data-field="duration" />
          <span class="slider-value">${node.data.duration}s</span>
        </div>
      </div>`;
    }

    // FPS
    if ('fps' in node.data) {
      html += `<div class="node-control">
        <div class="node-control-label">FPS</div>
        <select class="node-control-select" data-field="fps">
          ${[12, 24, 30, 60].map((f) => `<option value="${f}" ${node.data.fps === f ? 'selected' : ''}>${f} fps</option>`).join('')}
        </select>
      </div>`;
    }

    // Seed
    if ('seed' in node.data) {
      html += `<div class="node-control">
        <div class="node-control-label">Seed</div>
        <input class="node-control-input" type="text" data-field="seed" value="${node.data.seed || ''}" placeholder="Random" />
      </div>`;
    }

    // Scale (upscale)
    if ('scale' in node.data) {
      html += `<div class="node-control">
        <div class="node-control-label">Scale</div>
        <select class="node-control-select" data-field="scale">
          ${['2x', '4x', '8x'].map((s) => `<option value="${s}" ${node.data.scale === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>`;
    }

    // Output format
    if ('outputFormat' in node.data) {
      html += `<div class="node-control">
        <div class="node-control-label">Output Format</div>
        <select class="node-control-select" data-field="outputFormat">
          ${['png', 'jpg', 'webp'].map((f) => `<option value="${f}" ${node.data.outputFormat === f ? 'selected' : ''}>${f.toUpperCase()}</option>`).join('')}
        </select>
      </div>`;
    }

    // Style (style transfer)
    if (node.type === 'style-transfer' && 'style' in node.data) {
      html += `<div class="node-control">
        <div class="node-control-label">Style Preset</div>
        <select class="node-control-select" data-field="style">
          ${['anime', 'watercolor', 'oil-painting', 'pencil-sketch', 'cyberpunk', 'pop-art'].map((s) => `<option value="${s}" ${node.data.style === s ? 'selected' : ''}>${s.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')}</option>`).join('')}
        </select>
      </div>`;
    }

    // Quality (save output)
    if ('quality' in node.data) {
      html += `<div class="node-control">
        <div class="node-control-label">Quality</div>
        <div class="node-control-slider">
          <input type="range" min="1" max="100" value="${node.data.quality}" data-field="quality" />
          <span class="slider-value">${node.data.quality}%</span>
        </div>
      </div>`;
    }

    // Format (save output)
    if ('format' in node.data && node.type === 'save-output') {
      html += `<div class="node-control">
        <div class="node-control-label">Format</div>
        <select class="node-control-select" data-field="format">
          ${['png', 'jpg', 'webp', 'mp4'].map((f) => `<option value="${f}" ${node.data.format === f ? 'selected' : ''}>${f.toUpperCase()}</option>`).join('')}
        </select>
      </div>`;
    }

    // Image Input source
    if (node.type === 'image-input') {
      html += `<div class="node-control">
        <div class="node-control-label">Source</div>
        <div class="node-preview" style="height:140px" data-preview>
          <div class="node-preview-placeholder">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            <span>Click or drag to upload</span>
          </div>
        </div>
      </div>`;
    }

    return html;
  }

  // ============================================
  // Ports
  // ============================================
  function addPorts(div, node, def) {
    const body = div.querySelector('.node-body');
    if (!body) return;

    // Input ports on the left
    def.inputs.forEach((port, i) => {
      const portEl = document.createElement('div');
      portEl.className = 'node-port node-port-input';
      portEl.dataset.portId = port.id;
      portEl.dataset.portType = 'input';
      portEl.dataset.nodeId = node.id;
      portEl.title = port.label;

      // Position vertically (evenly spaced on the body)
      const spacing = 30;
      const topOffset = 20 + i * spacing;
      portEl.style.top = topOffset + 'px';

      const label = document.createElement('span');
      label.className = 'node-port-label';
      label.textContent = port.label;
      portEl.appendChild(label);

      body.appendChild(portEl);
    });

    // Output ports on the right
    def.outputs.forEach((port, i) => {
      const portEl = document.createElement('div');
      portEl.className = 'node-port node-port-output';
      portEl.dataset.portId = port.id;
      portEl.dataset.portType = 'output';
      portEl.dataset.nodeId = node.id;
      portEl.title = port.label;

      const spacing = 30;
      const topOffset = 20 + i * spacing;
      portEl.style.top = topOffset + 'px';

      const label = document.createElement('span');
      label.className = 'node-port-label';
      label.textContent = port.label;
      portEl.appendChild(label);

      body.appendChild(portEl);
    });
  }

  // ============================================
  // Node Events
  // ============================================
  function setupNodeEvents(div, node) {
    const header = div.querySelector('.node-header');
    const deleteBtn = div.querySelector('.node-delete-btn');

    // Drag via header
    header.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.stopPropagation();

      state.isDraggingNode = true;
      state.dragNodeId = node.id;
      const canvasPos = screenToCanvas(e.clientX, e.clientY);
      state.dragOffset = {
        x: canvasPos.x - node.x,
        y: canvasPos.y - node.y,
      };

      div.classList.add('dragging');
      selectNode(node.id);
    });

    // Delete button
    if (deleteBtn) {
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteNode(node.id);
      });
    }

    // Select on click
    div.addEventListener('mousedown', (e) => {
      if (e.target.closest('.node-port')) return;
      if (e.target.closest('.node-action-btn')) return;
      selectNode(node.id);
    });

    // Context menu
    div.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      selectNode(node.id);
      showContextMenu(e.clientX, e.clientY);
    });

    // Port events
    div.querySelectorAll('.node-port').forEach((portEl) => {
      portEl.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        startConnection(portEl, e);
      });
    });

    // Control change events
    setupControlEvents(div, node);
  }

  function setupControlEvents(div, node) {
    // Select controls
    div.querySelectorAll('.node-control-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        e.stopPropagation();
        const field = sel.dataset.field;
        node.data[field] = field === 'fps' ? parseInt(sel.value) : sel.value;
        saveHistory();
      });
      sel.addEventListener('mousedown', (e) => e.stopPropagation());
    });

    // Textarea controls
    div.querySelectorAll('.node-control-textarea').forEach((ta) => {
      ta.addEventListener('input', (e) => {
        node.data[ta.dataset.field] = ta.value;
      });
      ta.addEventListener('mousedown', (e) => e.stopPropagation());
      ta.addEventListener('focus', (e) => e.stopPropagation());
    });

    // Input controls
    div.querySelectorAll('.node-control-input').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        node.data[inp.dataset.field] = inp.value;
      });
      inp.addEventListener('mousedown', (e) => e.stopPropagation());
    });

    // Slider controls
    div.querySelectorAll('input[type="range"]').forEach((slider) => {
      slider.addEventListener('input', (e) => {
        e.stopPropagation();
        const field = slider.dataset.field;
        const val = parseInt(slider.value);
        const valueSpan = slider.parentElement.querySelector('.slider-value');

        if (field === 'strength') {
          node.data[field] = val / 100;
          if (valueSpan) valueSpan.textContent = val + '%';
        } else if (field === 'duration') {
          node.data[field] = val;
          if (valueSpan) valueSpan.textContent = val + 's';
        } else if (field === 'quality') {
          node.data[field] = val;
          if (valueSpan) valueSpan.textContent = val + '%';
        } else {
          node.data[field] = val;
          if (valueSpan) valueSpan.textContent = val;
        }
      });
      slider.addEventListener('mousedown', (e) => e.stopPropagation());
    });

    // Aspect ratio buttons
    div.querySelectorAll('.aspect-ratio-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const ratio = btn.dataset.ratio;
        node.data.aspectRatio = ratio;

        // Update active state
        div.querySelectorAll('.aspect-ratio-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        // Update preview height (the key interactive feature!)
        const ar = ASPECT_RATIOS[ratio];
        const previewW = 252;
        const previewH = Math.round(previewW * (ar.h / ar.w));
        const clampedH = Math.max(80, Math.min(350, previewH));

        const preview = div.querySelector('[data-preview]');
        if (preview) {
          preview.style.height = clampedH + 'px';
          const placeholder = preview.querySelector('.node-preview-placeholder span');
          if (placeholder) placeholder.textContent = ratio;
        }

        // Update connections since node size changed
        requestAnimationFrame(() => renderAllConnections());
        saveHistory();
      });
      btn.addEventListener('mousedown', (e) => e.stopPropagation());
    });
  }

  // ============================================
  // Node Selection
  // ============================================
  function selectNode(nodeId) {
    // Deselect previous
    dom.nodesLayer.querySelectorAll('.node.selected').forEach((n) => n.classList.remove('selected'));
    state.selectedNodeId = nodeId;
    state.selectedConnectionId = null;

    const div = dom.nodesLayer.querySelector(`[data-node-id="${nodeId}"]`);
    if (div) {
      div.classList.add('selected');
      // Bring to front
      dom.nodesLayer.appendChild(div);
    }

    // Open settings panel
    const node = state.nodes.find((n) => n.id === nodeId);
    if (node) {
      openSettingsPanel(node);
    }
  }

  function deselectAll() {
    dom.nodesLayer.querySelectorAll('.node.selected').forEach((n) => n.classList.remove('selected'));
    state.selectedNodeId = null;
    state.selectedConnectionId = null;
    closeSettingsPanel();
  }

  // ============================================
  // Connections
  // ============================================
  function startConnection(portEl, e) {
    const nodeId = portEl.dataset.nodeId;
    const portId = portEl.dataset.portId;
    const portType = portEl.dataset.portType;

    // Get port position in canvas coords
    const rect = portEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    state.isConnecting = true;
    state.connectFrom = { nodeId, portId, portType, screenX: cx, screenY: cy };

    dom.tempConnectionLine.setAttribute('d', '');
    dom.canvasContainer.style.cursor = 'crosshair';
  }

  function updateTempConnection(mouseX, mouseY) {
    if (!state.isConnecting || !state.connectFrom) return;

    const fromScreen = state.connectFrom;
    const from = screenToCanvas(fromScreen.screenX, fromScreen.screenY);
    const to = screenToCanvas(mouseX, mouseY);

    const dx = Math.abs(to.x - from.x) * 0.5;
    let d;

    if (fromScreen.portType === 'output') {
      d = `M ${from.x} ${from.y} C ${from.x + dx} ${from.y}, ${to.x - dx} ${to.y}, ${to.x} ${to.y}`;
    } else {
      d = `M ${from.x} ${from.y} C ${from.x - dx} ${from.y}, ${to.x + dx} ${to.y}, ${to.x} ${to.y}`;
    }

    dom.tempConnectionLine.setAttribute('d', d);
  }

  function finishConnection(targetPortEl) {
    if (!state.isConnecting || !state.connectFrom) return;

    const fromNodeId = state.connectFrom.nodeId;
    const fromPortId = state.connectFrom.portId;
    const fromPortType = state.connectFrom.portType;
    const toNodeId = targetPortEl.dataset.nodeId;
    const toPortId = targetPortEl.dataset.portId;
    const toPortType = targetPortEl.dataset.portType;

    // Validate: can't connect same node
    if (fromNodeId === toNodeId) {
      cancelConnection();
      return;
    }

    // Validate: must connect output to input
    if (fromPortType === toPortType) {
      cancelConnection();
      showToast('Connect output to input', 'error');
      return;
    }

    // Determine direction
    let outNodeId, outPortId, inNodeId, inPortId;
    if (fromPortType === 'output') {
      outNodeId = fromNodeId;
      outPortId = fromPortId;
      inNodeId = toNodeId;
      inPortId = toPortId;
    } else {
      outNodeId = toNodeId;
      outPortId = toPortId;
      inNodeId = fromNodeId;
      inPortId = fromPortId;
    }

    // Check if input already has a connection (only one connection per input)
    const existing = state.connections.find(
      (c) => c.toNodeId === inNodeId && c.toPortId === inPortId
    );
    if (existing) {
      // Remove old connection
      state.connections = state.connections.filter((c) => c.id !== existing.id);
    }

    // Create connection
    state.connectionCounter++;
    const conn = {
      id: 'conn_' + state.connectionCounter,
      fromNodeId: outNodeId,
      fromPortId: outPortId,
      toNodeId: inNodeId,
      toPortId: inPortId,
    };
    state.connections.push(conn);

    cancelConnection();
    renderAllConnections();
    updatePortStates();
    saveHistory();
    showToast('Connected', 'success');
  }

  function cancelConnection() {
    state.isConnecting = false;
    state.connectFrom = null;
    dom.tempConnectionLine.setAttribute('d', '');
    dom.canvasContainer.style.cursor = 'grab';
  }

  function renderAllConnections() {
    // Clear existing
    dom.connectionsSvg.querySelectorAll('.connection-line').forEach((l) => l.remove());

    state.connections.forEach((conn) => {
      renderConnection(conn);
    });
  }

  function renderConnection(conn) {
    const fromNode = dom.nodesLayer.querySelector(`[data-node-id="${conn.fromNodeId}"]`);
    const toNode = dom.nodesLayer.querySelector(`[data-node-id="${conn.toNodeId}"]`);
    if (!fromNode || !toNode) return;

    const fromPort = fromNode.querySelector(`.node-port-output[data-port-id="${conn.fromPortId}"]`);
    const toPort = toNode.querySelector(`.node-port-input[data-port-id="${conn.toPortId}"]`);
    if (!fromPort || !toPort) return;

    // Get positions relative to nodesLayer
    const fromRect = fromPort.getBoundingClientRect();
    const toRect = toPort.getBoundingClientRect();
    const layerRect = dom.nodesLayer.getBoundingClientRect();

    const x1 = (fromRect.left + fromRect.width / 2 - layerRect.left) / state.zoom;
    const y1 = (fromRect.top + fromRect.height / 2 - layerRect.top) / state.zoom;
    const x2 = (toRect.left + toRect.width / 2 - layerRect.left) / state.zoom;
    const y2 = (toRect.top + toRect.height / 2 - layerRect.top) / state.zoom;

    const dx = Math.abs(x2 - x1) * 0.5;
    const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.classList.add('connection-line');
    path.setAttribute('d', d);
    path.dataset.connectionId = conn.id;
    path.style.pointerEvents = 'stroke';

    path.addEventListener('click', (e) => {
      e.stopPropagation();
      state.selectedConnectionId = conn.id;
      dom.connectionsSvg.querySelectorAll('.connection-line').forEach((l) => l.classList.remove('selected'));
      path.classList.add('selected');
    });

    dom.connectionsSvg.appendChild(path);
  }

  function updatePortStates() {
    // Reset all ports
    dom.nodesLayer.querySelectorAll('.node-port').forEach((p) => p.classList.remove('connected'));

    // Mark connected ports
    state.connections.forEach((conn) => {
      const fromNode = dom.nodesLayer.querySelector(`[data-node-id="${conn.fromNodeId}"]`);
      const toNode = dom.nodesLayer.querySelector(`[data-node-id="${conn.toNodeId}"]`);

      if (fromNode) {
        const port = fromNode.querySelector(`.node-port-output[data-port-id="${conn.fromPortId}"]`);
        if (port) port.classList.add('connected');
      }
      if (toNode) {
        const port = toNode.querySelector(`.node-port-input[data-port-id="${conn.toPortId}"]`);
        if (port) port.classList.add('connected');
      }
    });
  }

  // ============================================
  // Add Node Panel
  // ============================================
  function populateAddNodePanel(filter) {
    const body = dom.addNodePanelBody;
    body.innerHTML = '';

    const categories = {
      photo: 'Photo Generation',
      video: 'Video Generation',
      edit: 'Editing',
      input: 'Input',
      output: 'Output',
    };

    const filterLower = (filter || '').toLowerCase();

    Object.entries(categories).forEach(([catKey, catLabel]) => {
      const items = Object.entries(NODE_TYPES).filter(
        ([, def]) => def.category === catKey && (!filterLower || def.name.toLowerCase().includes(filterLower) || def.description.toLowerCase().includes(filterLower))
      );

      if (items.length === 0) return;

      const catDiv = document.createElement('div');
      catDiv.className = 'anp-category';
      catDiv.innerHTML = `<div class="anp-category-title">${catLabel}</div>`;

      items.forEach(([typeId, def]) => {
        const btn = document.createElement('button');
        btn.className = 'anp-node-item';
        btn.dataset.category = def.category;
        btn.innerHTML = `
          <div class="anp-node-icon">${def.icon}</div>
          <div class="anp-node-info">
            <div class="anp-node-name">${def.name}</div>
            <div class="anp-node-desc">${def.description}</div>
          </div>
        `;

        btn.addEventListener('click', () => {
          // Place node in center of visible canvas
          const rect = dom.canvasContainer.getBoundingClientRect();
          const center = screenToCanvas(rect.left + rect.width / 2, rect.top + rect.height / 2);
          // Offset randomly so multiple adds don't stack exactly
          const offsetX = (Math.random() - 0.5) * 100;
          const offsetY = (Math.random() - 0.5) * 60;
          createNode(typeId, center.x - 140 + offsetX, center.y - 100 + offsetY);
          closeAddNodePanel();
          showToast(`Added ${def.name}`, 'success');
        });

        catDiv.appendChild(btn);
      });

      body.appendChild(catDiv);
    });
  }

  function openAddNodePanel() {
    state.addNodePanelOpen = true;
    dom.addNodePanel.classList.remove('hidden');
    dom.nodeSearchInput.value = '';
    dom.nodeSearchInput.focus();
    populateAddNodePanel('');
  }

  function closeAddNodePanel() {
    state.addNodePanelOpen = false;
    dom.addNodePanel.classList.add('hidden');
  }

  // ============================================
  // Settings Panel
  // ============================================
  function openSettingsPanel(node) {
    const def = NODE_TYPES[node.type];
    if (!def) return;

    dom.spTitle.textContent = def.name;
    dom.spBody.innerHTML = '';

    // Position section
    let html = `<div class="sp-section">
      <div class="sp-section-title">Position</div>
      <div class="sp-row">
        <label>X</label>
        <input class="sp-input" type="number" value="${Math.round(node.x)}" data-sp-field="x" />
      </div>
      <div class="sp-row">
        <label>Y</label>
        <input class="sp-input" type="number" value="${Math.round(node.y)}" data-sp-field="y" />
      </div>
    </div>`;

    // Node type info
    html += `<div class="sp-section">
      <div class="sp-section-title">Node Info</div>
      <div class="sp-row">
        <label>Type</label>
        <span style="font-size:12px;color:var(--text-secondary)">${def.name}</span>
      </div>
      <div class="sp-row">
        <label>Category</label>
        <span style="font-size:12px;color:var(--text-secondary)">${def.category}</span>
      </div>
      <div class="sp-row">
        <label>ID</label>
        <span style="font-size:11px;color:var(--text-dim);word-break:break-all">${node.id}</span>
      </div>
    </div>`;

    // Connections info
    const inConns = state.connections.filter((c) => c.toNodeId === node.id);
    const outConns = state.connections.filter((c) => c.fromNodeId === node.id);

    html += `<div class="sp-section">
      <div class="sp-section-title">Connections</div>
      <div class="sp-row">
        <label>Inputs</label>
        <span style="font-size:12px;color:var(--text-secondary)">${inConns.length} connected</span>
      </div>
      <div class="sp-row">
        <label>Outputs</label>
        <span style="font-size:12px;color:var(--text-secondary)">${outConns.length} connected</span>
      </div>
    </div>`;

    dom.spBody.innerHTML = html;

    // Position input events
    dom.spBody.querySelectorAll('[data-sp-field]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const field = inp.dataset.spField;
        const val = parseFloat(inp.value) || 0;
        node[field] = val;

        const div = dom.nodesLayer.querySelector(`[data-node-id="${node.id}"]`);
        if (div) {
          div.style.left = node.x + 'px';
          div.style.top = node.y + 'px';
        }
        renderAllConnections();
      });
    });

    state.settingsPanelOpen = true;
    dom.settingsPanel.classList.remove('hidden');
  }

  function closeSettingsPanel() {
    state.settingsPanelOpen = false;
    dom.settingsPanel.classList.add('hidden');
  }

  // ============================================
  // Context Menu
  // ============================================
  function showContextMenu(x, y) {
    dom.ctxMenu.classList.remove('hidden');
    dom.ctxMenu.style.left = x + 'px';
    dom.ctxMenu.style.top = y + 'px';

    // Keep in viewport
    const rect = dom.ctxMenu.getBoundingClientRect();
    if (rect.right > window.innerWidth) {
      dom.ctxMenu.style.left = (x - rect.width) + 'px';
    }
    if (rect.bottom > window.innerHeight) {
      dom.ctxMenu.style.top = (y - rect.height) + 'px';
    }
  }

  function hideContextMenu() {
    dom.ctxMenu.classList.add('hidden');
  }

  // ============================================
  // History
  // ============================================
  function saveHistory() {
    const snapshot = {
      nodes: JSON.parse(JSON.stringify(state.nodes)),
      connections: JSON.parse(JSON.stringify(state.connections)),
    };
    state.history = state.history.slice(0, state.historyIndex + 1);
    state.history.push(snapshot);
    state.historyIndex = state.history.length - 1;

    // Limit history
    if (state.history.length > 50) {
      state.history.shift();
      state.historyIndex--;
    }

    updateHistoryButtons();
  }

  function undo() {
    if (state.historyIndex <= 0) return;
    state.historyIndex--;
    restoreHistory();
  }

  function redo() {
    if (state.historyIndex >= state.history.length - 1) return;
    state.historyIndex++;
    restoreHistory();
  }

  function restoreHistory() {
    const snapshot = state.history[state.historyIndex];
    if (!snapshot) return;

    state.nodes = JSON.parse(JSON.stringify(snapshot.nodes));
    state.connections = JSON.parse(JSON.stringify(snapshot.connections));

    // Re-render all
    dom.nodesLayer.innerHTML = '';
    state.nodes.forEach((n) => renderNode(n));
    renderAllConnections();
    updatePortStates();
    updateEmptyState();
    updateHistoryButtons();

    state.selectedNodeId = null;
    closeSettingsPanel();
  }

  function updateHistoryButtons() {
    dom.undoBtn.disabled = state.historyIndex <= 0;
    dom.redoBtn.disabled = state.historyIndex >= state.history.length - 1;
  }

  // ============================================
  // UI Helpers
  // ============================================
  function updateEmptyState() {
    if (state.nodes.length > 0) {
      dom.canvasEmpty.style.display = 'none';
    } else {
      dom.canvasEmpty.style.display = '';
    }
  }

  function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast ${type || ''}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 300);
    }, 2000);
  }

  function fitView() {
    if (state.nodes.length === 0) {
      state.zoom = 1;
      state.panX = 0;
      state.panY = 0;
      updateCanvasTransform();
      return;
    }

    const rect = dom.canvasContainer.getBoundingClientRect();
    const padding = 80;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    state.nodes.forEach((n) => {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + 280);

      // Estimate node height
      const el = dom.nodesLayer.querySelector(`[data-node-id="${n.id}"]`);
      const h = el ? el.offsetHeight : 300;
      maxY = Math.max(maxY, n.y + h);
    });

    const contentW = maxX - minX;
    const contentH = maxY - minY;
    const scaleX = (rect.width - padding * 2) / contentW;
    const scaleY = (rect.height - padding * 2) / contentH;
    const newZoom = Math.max(0.1, Math.min(1.5, Math.min(scaleX, scaleY)));

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    state.zoom = newZoom;
    state.panX = rect.width / 2 - centerX * newZoom;
    state.panY = rect.height / 2 - centerY * newZoom;

    updateCanvasTransform();
    renderAllConnections();
  }

  // ============================================
  // Event Handlers - Canvas
  // ============================================
  function initCanvasEvents() {
    const canvas = dom.canvasContainer;

    // Pan start
    canvas.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;

      // Check if clicking on empty canvas (not a node)
      if (e.target === canvas || e.target === dom.canvasGrid || e.target === dom.canvasEmpty || e.target.closest('.canvas-empty')) {
        state.isPanning = true;
        state.panStartMouse = { x: e.clientX, y: e.clientY };
        state.panStartOffset = { x: state.panX, y: state.panY };
        canvas.classList.add('grabbing');

        deselectAll();
        hideContextMenu();
        closeAddNodePanel();
      }
    });

    // Mouse move (pan or drag node or draw connection)
    document.addEventListener('mousemove', (e) => {
      if (state.isPanning) {
        state.panX = state.panStartOffset.x + (e.clientX - state.panStartMouse.x);
        state.panY = state.panStartOffset.y + (e.clientY - state.panStartMouse.y);
        updateCanvasTransform();
        renderAllConnections();
      }

      if (state.isDraggingNode && state.dragNodeId) {
        const canvasPos = screenToCanvas(e.clientX, e.clientY);
        const node = state.nodes.find((n) => n.id === state.dragNodeId);
        if (node) {
          node.x = canvasPos.x - state.dragOffset.x;
          node.y = canvasPos.y - state.dragOffset.y;

          const div = dom.nodesLayer.querySelector(`[data-node-id="${node.id}"]`);
          if (div) {
            div.style.left = node.x + 'px';
            div.style.top = node.y + 'px';
          }
          renderAllConnections();
        }
      }

      if (state.isConnecting) {
        updateTempConnection(e.clientX, e.clientY);
      }
    });

    // Mouse up
    document.addEventListener('mouseup', (e) => {
      if (state.isPanning) {
        state.isPanning = false;
        canvas.classList.remove('grabbing');
      }

      if (state.isDraggingNode) {
        state.isDraggingNode = false;
        const div = dom.nodesLayer.querySelector(`[data-node-id="${state.dragNodeId}"]`);
        if (div) div.classList.remove('dragging');
        state.dragNodeId = null;
        saveHistory();
      }

      if (state.isConnecting) {
        // Check if we ended on a port
        const target = document.elementFromPoint(e.clientX, e.clientY);
        const portEl = target ? target.closest('.node-port') : null;

        if (portEl) {
          finishConnection(portEl);
        } else {
          cancelConnection();
        }
      }
    });

    // Zoom with wheel
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.08 : 0.08;
      const rect = canvas.getBoundingClientRect();
      setZoom(state.zoom + delta, e.clientX - rect.left, e.clientY - rect.top);
      renderAllConnections();
    }, { passive: false });

    // Context menu on canvas
    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
    });

    // Click to deselect connection
    canvas.addEventListener('click', (e) => {
      if (e.target === canvas || e.target === dom.canvasGrid) {
        dom.connectionsSvg.querySelectorAll('.connection-line').forEach((l) => l.classList.remove('selected'));
        state.selectedConnectionId = null;
      }
    });
  }

  // ============================================
  // Event Handlers - UI Controls
  // ============================================
  function initUIEvents() {
    // Add Node FAB
    dom.addNodeFab.addEventListener('click', () => {
      if (state.addNodePanelOpen) {
        closeAddNodePanel();
      } else {
        openAddNodePanel();
      }
    });

    dom.addNodePanelClose.addEventListener('click', closeAddNodePanel);

    // Node search
    dom.nodeSearchInput.addEventListener('input', () => {
      populateAddNodePanel(dom.nodeSearchInput.value);
    });
    dom.nodeSearchInput.addEventListener('mousedown', (e) => e.stopPropagation());

    // Settings panel close
    dom.settingsPanelClose.addEventListener('click', () => {
      closeSettingsPanel();
      deselectAll();
    });

    // Zoom buttons
    dom.zoomInBtn.addEventListener('click', () => {
      const rect = dom.canvasContainer.getBoundingClientRect();
      setZoom(state.zoom + 0.1, rect.width / 2, rect.height / 2);
      renderAllConnections();
    });
    dom.zoomOutBtn.addEventListener('click', () => {
      const rect = dom.canvasContainer.getBoundingClientRect();
      setZoom(state.zoom - 0.1, rect.width / 2, rect.height / 2);
      renderAllConnections();
    });
    dom.fitViewBtn.addEventListener('click', fitView);

    // Undo/Redo
    dom.undoBtn.addEventListener('click', undo);
    dom.redoBtn.addEventListener('click', redo);

    // Run button
    dom.runBtn.addEventListener('click', () => {
      if (state.nodes.length === 0) {
        showToast('Add nodes to run workflow', 'error');
        return;
      }
      showToast('Running workflow...', 'success');
      // Simulate running
      state.nodes.forEach((n) => {
        const el = dom.nodesLayer.querySelector(`[data-node-id="${n.id}"]`);
        if (el) {
          const dot = el.querySelector('.node-status-dot');
          const text = el.querySelector('.node-status span');
          if (dot) {
            dot.className = 'node-status-dot running';
            if (text) text.textContent = 'Running...';
          }
        }
      });

      // Simulate completion
      setTimeout(() => {
        state.nodes.forEach((n) => {
          const el = dom.nodesLayer.querySelector(`[data-node-id="${n.id}"]`);
          if (el) {
            const dot = el.querySelector('.node-status-dot');
            const text = el.querySelector('.node-status span');
            if (dot) {
              dot.className = 'node-status-dot ready';
              if (text) text.textContent = 'Done';
            }
          }
        });
        showToast('Workflow completed!', 'success');
      }, 3000);
    });

    // Context menu items
    dom.ctxMenu.querySelectorAll('.ctx-item').forEach((item) => {
      item.addEventListener('click', () => {
        const action = item.dataset.action;
        if (state.selectedNodeId) {
          switch (action) {
            case 'duplicate':
              duplicateNode(state.selectedNodeId);
              break;
            case 'disconnect':
              disconnectAllFromNode(state.selectedNodeId);
              break;
            case 'delete':
              deleteNode(state.selectedNodeId);
              break;
          }
        }
        hideContextMenu();
      });
    });

    // Click anywhere to hide context menu
    document.addEventListener('click', hideContextMenu);
  }

  // ============================================
  // Keyboard Shortcuts
  // ============================================
  function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Don't handle when typing in inputs
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

      const key = e.key.toLowerCase();

      // Delete selected node or connection
      if (key === 'delete' || key === 'backspace') {
        if (state.selectedNodeId) {
          deleteNode(state.selectedNodeId);
        } else if (state.selectedConnectionId) {
          state.connections = state.connections.filter((c) => c.id !== state.selectedConnectionId);
          state.selectedConnectionId = null;
          renderAllConnections();
          updatePortStates();
          saveHistory();
          showToast('Connection removed');
        }
      }

      // Undo/Redo
      if ((e.ctrlKey || e.metaKey) && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }

      // Duplicate
      if ((e.ctrlKey || e.metaKey) && key === 'd') {
        e.preventDefault();
        if (state.selectedNodeId) {
          duplicateNode(state.selectedNodeId);
        }
      }

      // Zoom
      if ((e.ctrlKey || e.metaKey) && (key === '=' || key === '+')) {
        e.preventDefault();
        const rect = dom.canvasContainer.getBoundingClientRect();
        setZoom(state.zoom + 0.1, rect.width / 2, rect.height / 2);
        renderAllConnections();
      }
      if ((e.ctrlKey || e.metaKey) && key === '-') {
        e.preventDefault();
        const rect = dom.canvasContainer.getBoundingClientRect();
        setZoom(state.zoom - 0.1, rect.width / 2, rect.height / 2);
        renderAllConnections();
      }
      if ((e.ctrlKey || e.metaKey) && key === '0') {
        e.preventDefault();
        state.zoom = 1;
        state.panX = 0;
        state.panY = 0;
        updateCanvasTransform();
        renderAllConnections();
      }

      // Escape
      if (key === 'escape') {
        if (state.isConnecting) {
          cancelConnection();
        } else if (state.addNodePanelOpen) {
          closeAddNodePanel();
        } else {
          deselectAll();
          hideContextMenu();
        }
      }

      // Add node (A key)
      if (key === 'a' && !e.ctrlKey && !e.metaKey) {
        if (state.addNodePanelOpen) {
          closeAddNodePanel();
        } else {
          openAddNodePanel();
        }
      }

      // Fit view (F key)
      if (key === 'f' && !e.ctrlKey && !e.metaKey) {
        fitView();
      }
    });
  }

  // ============================================
  // Initialize
  // ============================================
  function init() {
    hideLoading();
    initCanvasEvents();
    initUIEvents();
    initKeyboardShortcuts();
    populateAddNodePanel('');
    updateCanvasTransform();
    updateHistoryButtons();

    // Save initial empty state to history
    saveHistory();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
