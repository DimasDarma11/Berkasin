# 🚀 Berkasin Desktop - Build Instructions

## ✅ What's Complete

Branch: `desktop/main`

### 1. Project Structure ✅
- Tauri 2.0 integrated
- Rust backend (`src-tauri/src/main.rs`)
- Complete Berkasin UI (6 tools)
- Context menu scripts ready

### 2. Features Implemented ✅
- File argument parsing (--file, --tool)
- Event system (file-open events)
- Tauri helper utilities
- PowerShell scripts for context menu

### 3. Configuration ✅
- `tauri.conf.json` configured
- `vite.config.ts` with Tauri externals
- `Cargo.toml` with dependencies
- npm scripts ready

---

## 🔧 Build Process (Manual Steps)

### **Step 1: Restart PowerShell/Terminal**

**IMPORTANT**: Close ALL PowerShell windows and open NEW one as Administrator.

This reloads PATH environment variables for Rust/Cargo.

---

### **Step 2: Verify Tools**

```powershell
# Test Rust
rustc --version
cargo --version

# Test Tauri CLI  
cargo tauri --version

# Test Node
node --version
npm --version
```

**Expected**: All commands return version numbers.

**If not**:
- Restart computer to reload PATH
- Or manually add to PATH:
  - `C:\Users\ThinkPad T14\.cargo\bin`
  - `C:\Program Files (x86)\Microsoft Visual Studio\...\VC\Tools\MSVC\...\bin\Hostx64\x64`

---

### **Step 3: Navigate to Project**

```powershell
cd "C:\Users\ThinkPad T14\Documents\Program Client\Berkasin"
git checkout desktop/main
```

---

### **Step 4: Install Dependencies**

```powershell
npm install
```

Should install ~535 packages including:
- @tauri-apps/api
- @tauri-apps/cli
- esbuild
- All Berkasin dependencies

---

### **Step 5: Test Dev Mode First**

```powershell
npm run tauri:dev
```

**Expected**:
- Vite dev server starts
- Rust compiles (~30 seconds)
- Desktop window opens with Berkasin UI

**If works**: Continue to Step 6
**If fails**: Check error and fix before building

---

### **Step 6: Build Production**

```powershell
npm run tauri:build
```

**Build Time**: 5-10 minutes (first build)

**Output**:
- `src-tauri\target\release\berkasin.exe`
- `src-tauri\target\release\bundle\nsis\berkasin_1.0.0_x64-setup.exe`

---

### **Step 7: Install Context Menu**

After build completes:

```powershell
# Run as Administrator
cd scripts
.\install-context-menu.ps1
```

**What it does**:
- Registers Berkasin in Windows Registry
- Adds right-click menu for images (.jpg, .png, .gif, etc)
- Adds right-click menu for PDFs

---

### **Step 8: Test Context Menu**

1. Navigate to any folder with images
2. Right-click on a `.jpg` or `.png` file
3. See Berkasin options:
   - Kompres dengan Berkasin
   - Konversi Format dengan Berkasin
   - Ubah Ukuran dengan Berkasin
   - Ubah ke PDF dengan Berkasin
   - Hapus Background dengan Berkasin
   - Buka dengan Berkasin

4. Click one → Berkasin opens with that file loaded!

---

## 🐛 Troubleshooting

### "cargo: command not found"

**Cause**: Cargo not in PATH after installation

**Fix**:
1. Close ALL terminals
2. Restart computer
3. Open NEW PowerShell
4. Test: `cargo --version`

**Manual PATH add**:
```powershell
$env:Path += ";$env:USERPROFILE\.cargo\bin"
```

---

### "Build failed: esbuild not found"

**Fix**:
```powershell
npm install --save-dev esbuild
```

---

### "Build failed: Tauri API externals"

Already fixed in `vite.config.ts`. If error persists:
```powershell
npm install @tauri-apps/api @tauri-apps/cli
```

---

### "Context menu doesn't appear"

**Fix**:
1. Verify `.exe` exists: `src-tauri\target\release\berkasin.exe`
2. Run installer as Admin
3. Restart Windows Explorer:
   ```powershell
   Stop-Process -Name explorer -Force
   ```

---

### "Access Denied" in installer script

**Fix**:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Then run as Administrator.

---

## 📂 File Locations

```
Berkasin/
├─ src-tauri/
│   ├─ src/main.rs              # Rust entry, file args parsing
│   ├─ Cargo.toml               # Rust dependencies
│   ├─ tauri.conf.json          # App configuration
│   └─ target/release/
│       └─ berkasin.exe         # Built executable
│
├─ scripts/
│   ├─ install-context-menu.ps1    # Installer
│   ├─ uninstall-context-menu.ps1  # Uninstaller
│   └─ CONTEXT_MENU_README.md      # Detailed docs
│
├─ src/
│   ├─ main.ts                  # Setup file-open listener
│   └─ lib/utils/
│       └─ tauriHelper.ts       # Desktop utilities
│
└─ BUILD_INSTRUCTIONS.md        # This file
```

---

## 📝 Git Commits Summary

Branch `desktop/main` contains:

1. **docs: add Tauri desktop implementation plan** (4abb9ab)
2. **feat: initialize Tauri desktop project structure** (4ca4aa0)
3. **fix: replace shell-open feature with tauri-plugin-shell** (c2ae1ce)
4. **fix: remove lib.rs and configure binary-only build** (ac5f6b5)
5. **fix: remove lib section from Cargo.toml** (d752ee6)
6. **fix: use cargo tauri instead of tauri command** (4668c13)
7. **feat: copy complete Berkasin UI from PoC branch** (7c3c496)
8. **feat: implement Windows right-click context menu integration** (commit 7)
9. **fix: add Tauri API externals to vite config** (7c6c4c3)
10. **fix: add esbuild dev dependency for Vite 8** (493c5f7)

---

## ✨ Expected Result

After successful build and context menu install:

✅ **Desktop App**:
- Standalone executable
- No internet needed (offline)
- All 6 tools work
- Native file picker
- Fast startup

✅ **Right-Click Integration**:
- Right-click any image → Berkasin options
- File opens directly in correct tool
- Professional UX (like 7-Zip)

✅ **Privacy**:
- 100% client-side processing
- No uploads, no tracking
- No network requests

---

## 🎯 Next Steps (After Build Success)

1. **Polish**:
   - Custom app icon (replace defaults)
   - About dialog with version
   - Settings persistence

2. **Installer**:
   - NSIS installer with auto context menu
   - Start menu shortcuts
   - Desktop shortcut
   - Uninstaller

3. **Code Signing** (optional):
   - Purchase certificate (~$300/year)
   - Sign berkasin.exe
   - Remove "Unknown Publisher" warning

4. **Distribution**:
   - GitHub Releases
   - Auto-update mechanism
   - User documentation

---

## 🆘 If Still Stuck

**Option 1**: Restart fresh terminal session
- Close all terminals
- Restart computer
- Try build again

**Option 2**: Check environment
```powershell
echo $env:Path | Select-String "cargo"
echo $env:Path | Select-String "MSVC"
```

**Option 3**: Manual Rust reload
```powershell
rustup default stable
rustup update
```

---

**Good luck! Berkasin desktop app is 95% done.** 🚀

Just need successful build + context menu install!
