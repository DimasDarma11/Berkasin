# 🖱️ Berkasin Context Menu Integration

## ✨ Feature

Right-click pada file gambar atau PDF di Windows Explorer untuk:
- 🗜️ **Kompres dengan Berkasin** (JPG, PNG, WEBP, GIF)
- 🔄 **Konversi Format dengan Berkasin** (antar format gambar)
- 📐 **Ubah Ukuran dengan Berkasin** (resize gambar)
- 📄 **Ubah ke PDF dengan Berkasin** (gambar → PDF)
- 🎨 **Hapus Background dengan Berkasin** (remove background)
- 📋 **Gabung PDF dengan Berkasin** (PDF files)
- 🚀 **Buka dengan Berkasin** (open app dengan file)

---

## 📦 Installation

### **Step 1: Build Production App**

```powershell
npm run tauri:build
```

Ini akan create `src-tauri\target\release\berkasin.exe`

---

### **Step 2: Run Context Menu Installer**

**Run PowerShell as Administrator:**

```powershell
cd scripts
.\install-context-menu.ps1
```

**What it does:**
- Registers context menu entries in Windows Registry
- Associates Berkasin with image/PDF files
- Adds icons to context menu

---

### **Step 3: Test**

1. Navigate to any folder with images or PDFs
2. Right-click on a file
3. See Berkasin options in context menu!

---

## 🗑️ Uninstallation

**Run PowerShell as Administrator:**

```powershell
cd scripts
.\uninstall-context-menu.ps1
```

This removes all Berkasin context menu entries.

---

## 🔧 How It Works

### **1. User Right-Clicks File**
Windows Explorer shows Berkasin menu items.

### **2. User Selects Tool**
Example: "Kompres dengan Berkasin"

### **3. Registry Launches App**
```
berkasin.exe --file "C:\path\to\image.jpg" --tool compress
```

### **4. Rust Backend Parses Args**
`src-tauri/src/main.rs` reads `--file` and `--tool` arguments.

### **5. Event Emitted to Frontend**
Rust emits `file-open` event with file path and tool.

### **6. Frontend Routes to Tool**
`tauriHelper.ts` navigates to tool page and loads file.

### **7. File Processed**
Tool page reads file via Tauri FS plugin and processes it.

---

## 📂 File Structure

```
scripts/
├─ install-context-menu.ps1      # Installer script
├─ uninstall-context-menu.ps1    # Uninstaller script
└─ CONTEXT_MENU_README.md        # This file

src-tauri/src/
└─ main.rs                        # Rust: parse CLI args, emit events

src/lib/utils/
└─ tauriHelper.ts                 # TypeScript: listen events, route to tools
```

---

## 🛠️ Registry Keys Created

For each supported extension (`.jpg`, `.png`, `.pdf`, etc.):

```
HKEY_CLASSES_ROOT
├─ .jpg
│   └─ shell
│       ├─ Berkasin              → "Buka dengan Berkasin"
│       ├─ BerkasinCompress      → "Kompres dengan Berkasin"
│       ├─ BerkasinConvert       → "Konversi Format dengan Berkasin"
│       ├─ BerkasinResize        → "Ubah Ukuran dengan Berkasin"
│       ├─ BerkasinToPDF         → "Ubah ke PDF dengan Berkasin"
│       └─ BerkasinRemoveBG      → "Hapus Background dengan Berkasin"
```

Each entry has:
- **Display name**: Text shown in context menu
- **Icon**: Path to `icon.ico`
- **Command**: Launch command with arguments

---

## ⚠️ Troubleshooting

### "Script is not digitally signed"
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### "Access Denied"
Run PowerShell **as Administrator**.

### Context menu doesn't appear
1. Restart Windows Explorer (or reboot)
2. Check if `berkasin.exe` exists in `target\release\`
3. Re-run installer script

### File doesn't open in app
1. Check Windows Event Viewer for errors
2. Test CLI manually:
   ```powershell
   .\berkasin.exe --file "C:\test.jpg" --tool compress
   ```

---

## 🚀 Future Enhancements

- [ ] Multi-file selection support (batch)
- [ ] Submenu organization (Tools → Compress, Convert, ...)
- [ ] Custom icon per tool
- [ ] NSIS/WiX installer with auto context menu
- [ ] Code signing (remove "Unknown Publisher" warning)

---

**Status**: ✅ Ready for testing
**Last Updated**: 2026-12-30
