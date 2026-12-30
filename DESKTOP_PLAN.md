# 🦀 Berkasin Desktop - Implementation Plan

## 📋 Project Overview

**Goal**: Build Windows desktop version of Berkasin using Tauri + Rust

**Tech Stack**:
- Frontend: Vite + Svelte + TypeScript (reuse from web)
- Backend: Rust (Tauri)
- Target: Windows 10/11 (WebView2)
- Distribution: Standalone .exe installer

---

## 🎯 Features

### Core Features (Phase 1)
- [ ] 6 Tools working offline:
  - [ ] Kompres Foto
  - [ ] Konversi Format
  - [ ] Ubah Ukuran
  - [ ] Foto ke PDF
  - [ ] Gabung PDF
  - [ ] Hapus Background
- [ ] Native file picker (open/save)
- [ ] Multiple file selection
- [ ] Drag & drop from Windows Explorer
- [ ] Progress UI for batch operations
- [ ] AI models bundled offline (@imgly/background-removal or MODNet)

### Desktop Integration (Phase 2)
- [ ] Right-click context menu:
  - [ ] "Berkasin → Kompres Foto"
  - [ ] "Berkasin → Konversi Format"
  - [ ] "Berkasin → Ubah Ukuran"
  - [ ] "Berkasin → Foto ke PDF"
  - [ ] "Berkasin → Hapus Background"
  - [ ] "Berkasin → Open Berkasin"
- [ ] Windows Registry integration
- [ ] Launch app with file argument
- [ ] System tray icon (optional)
- [ ] Windows notifications (toast)

### Polish (Phase 3)
- [ ] App icon & branding
- [ ] Windows installer (NSIS/WiX)
- [ ] Settings persistence (local storage)
- [ ] Output folder preference
- [ ] Auto-update mechanism (Tauri updater)
- [ ] Crash reporting (optional)

---

## 📂 Project Structure

```
berkasin-desktop/
├─ src/                      # Svelte frontend (copy from web)
│   ├─ pages/
│   ├─ lib/
│   │   ├─ components/
│   │   ├─ utils/
│   │   └─ workers/
│   ├─ app.css
│   └─ main.ts
│
├─ src-tauri/                # Rust backend
│   ├─ src/
│   │   ├─ main.rs          # App entry point
│   │   ├─ commands.rs      # Tauri commands (Rust → JS bridge)
│   │   ├─ file_handler.rs  # Native file I/O
│   │   ├─ context_menu.rs  # Windows shell extension
│   │   ├─ batch.rs         # Batch processing queue
│   │   └─ config.rs        # Settings management
│   │
│   ├─ Cargo.toml           # Rust dependencies
│   ├─ tauri.conf.json      # Tauri configuration
│   ├─ build.rs             # Build script
│   └─ icons/               # App icons (various sizes)
│
├─ models/                   # AI models (offline bundle)
│   └─ background-removal/
│
├─ installer/                # Windows installer config
│   ├─ nsis/
│   └─ wix/
│
├─ package.json
├─ vite.config.ts
└─ DESKTOP_PLAN.md          # This file
```

---

## 🛠️ Implementation Phases

### **Phase 1: Setup & Core Features** (Week 1)

#### Day 1-2: Tauri Project Setup
- [x] Install Rust toolchain
- [x] Install Tauri CLI
- [ ] Init Tauri project structure
- [ ] Copy Svelte frontend from web version
- [ ] Configure Tauri build settings
- [ ] Test basic app launch

#### Day 3-4: Tools Migration
- [ ] Test all 6 tools in Tauri WebView
- [ ] Verify AI models work offline
- [ ] Native file picker integration
- [ ] File save dialog
- [ ] Error handling for desktop context

#### Day 5-7: Desktop UX
- [ ] Multiple file drag & drop
- [ ] Batch processing UI
- [ ] Progress bars & status
- [ ] File queue management
- [ ] Output folder picker

**Deliverable**: Functional desktop app with all 6 tools

---

### **Phase 2: Windows Integration** (Week 2)

#### Day 8-10: Right-Click Context Menu
- [ ] Research Windows Shell Extension APIs
- [ ] Implement Rust code for Registry manipulation
- [ ] Add context menu entries
- [ ] Handle file path arguments on launch
- [ ] Deep link handler (berkasin://compress?file=...)

#### Day 11-12: System Integration
- [ ] Windows toast notifications
- [ ] System tray icon (minimize to tray)
- [ ] File associations (optional)
- [ ] Startup launch option (optional)

**Deliverable**: Desktop app dengan right-click integration

---

### **Phase 3: Polish & Distribution** (Week 3)

#### Day 13-15: App Polish
- [ ] App icon design & implementation
- [ ] Splash screen (optional)
- [ ] Settings UI (preferences)
- [ ] About dialog dengan credits
- [ ] Error logging & diagnostics

#### Day 16-18: Packaging
- [ ] Bundle AI models in app
- [ ] Windows installer (NSIS)
- [ ] Code signing setup (optional for first release)
- [ ] Auto-update configuration
- [ ] Testing on clean Windows install

#### Day 19-21: Documentation & Release
- [ ] User documentation
- [ ] Installation guide
- [ ] Troubleshooting guide
- [ ] GitHub releases setup
- [ ] First public release (v0.1.0-beta)

**Deliverable**: Distributable Windows installer

---

## 🔧 Technical Decisions

### Why Tauri?
- ✅ **Small binary size**: ~10-15MB (vs Electron ~150MB)
- ✅ **Low memory usage**: ~50MB RAM (vs Electron ~200MB)
- ✅ **Native performance**: Rust backend
- ✅ **Security**: Memory-safe, sandboxed
- ✅ **Modern**: Active development, good ecosystem

### Frontend: Why Reuse Web Code?
- ✅ 90% code reuse (Vite + Svelte works in Tauri)
- ✅ Faster development (proven code)
- ✅ Consistent UX (web & desktop similar)
- ✅ Easier maintenance (share bug fixes)

### AI Models: Bundling Strategy
**Option A: Bundle All (Chosen)**
- Pros: Offline from start, predictable size
- Cons: Larger installer (~100MB)

**Option B: Download on First Use**
- Pros: Smaller installer (~10MB)
- Cons: Needs internet, slower first run

**Decision**: Bundle all for better user experience

---

## 🚧 Challenges & Mitigations

### Challenge 1: WebView2 Compatibility
**Problem**: Transformers.js (ONNX Runtime) might not work in WebView2

**Mitigation**:
1. Test ONNX Runtime in Tauri WebView early
2. If fails, fallback to WASM backend (confirmed works)
3. Worst case: Use native Rust for AI inference (ort crate)

### Challenge 2: Windows Shell Extension
**Problem**: Right-click integration needs admin permission

**Mitigation**:
1. Installer requests UAC elevation
2. Graceful fallback if user denies (app still works)
3. Clear messaging during install

### Challenge 3: Code Signing
**Problem**: Windows SmartScreen blocks unsigned .exe

**Mitigation**:
1. First release: "Download at your own risk" messaging
2. Open source trust (GitHub releases)
3. Future: Purchase certificate (~$300/year)

### Challenge 4: App Size
**Problem**: AI models + app = ~100MB installer

**Mitigation**:
1. Acceptable for desktop software (vs Photoshop 2GB)
2. Delta updates for future versions
3. Clear about download size upfront

---

## 📊 Success Metrics

### Technical
- [ ] All 6 tools work without internet
- [ ] App launches in < 3 seconds
- [ ] Memory usage < 100MB idle
- [ ] Installer size < 150MB
- [ ] Right-click menu responds < 500ms

### User Experience
- [ ] Drag & drop feels instant
- [ ] Batch processing doesn't freeze UI
- [ ] Error messages are helpful
- [ ] Settings persist across launches

---

## 🎯 Launch Criteria

Before first public release (v0.1.0-beta):
- [ ] All 6 tools tested on clean Windows 10/11
- [ ] Right-click context menu works
- [ ] Installer completes without errors
- [ ] No crashes during 1-hour stress test
- [ ] Documentation complete

---

## 📅 Timeline

| Phase | Duration | Target Date |
|-------|----------|-------------|
| Setup & Core | 1 week | Week 1 |
| Windows Integration | 1 week | Week 2 |
| Polish & Distribution | 1 week | Week 3 |
| **Total** | **~3 weeks** | **TBD** |

---

## 🔄 Post-Launch

After Windows version stable:
1. ✅ Gather user feedback
2. 🐛 Fix critical bugs
3. 🚀 Add requested features
4. 🐧 Linux support (if demand exists)
5. 🍎 macOS support (future)

---

## 📝 Notes

- **Web version**: DO NOT MODIFY (user maintains separately)
- **Branch**: `desktop/main` (isolated from `master`)
- **Focus**: Windows first, other platforms later
- **Philosophy**: Ship working software, iterate based on feedback

---

**Last Updated**: 2025-03-08
**Status**: 🚧 Phase 1 - Setup in progress
