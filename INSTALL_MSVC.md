# 🛠️ Install Microsoft C++ Build Tools

## ⚠️ Required for Tauri + Rust on Windows

Rust needs MSVC (Microsoft Visual C++) toolchain to compile Windows applications.

---

## 📥 Installation Steps

### **Option 1: Automatic (In Progress)**

VS Build Tools installer sudah didownload dan running:
- Location: `C:\Users\ThinkPad T14\AppData\Local\Temp\vs_buildtools.exe`
- Size: ~4MB (installer akan download ~6GB components)

### **Manual Steps dalam Installer:**

1. **✅ Installer window akan muncul**
   - Tunggu loading selesai

2. **✅ Pilih Workload: "Desktop development with C++"**
   - Tab: Workloads
   - Centang: ☑️ Desktop development with C++
   - Ini akan install:
     - MSVC v143 compiler
     - Windows 10/11 SDK
     - CMake tools
     - C++ core features

3. **⏳ Klik "Install" atau "Modify"**
   - Download size: ~6GB
   - Install time: 10-20 minutes
   - Butuh koneksi internet stabil

4. **🔄 Restart PowerShell setelah selesai**
   - Close semua PowerShell/CMD windows
   - Buka baru untuk reload PATH

---

## 🧪 Verify Installation

Setelah install selesai dan restart PowerShell:

```powershell
# Check MSVC compiler
where.exe link.exe

# Should output something like:
# C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Tools\MSVC\14.xx.xxxxx\bin\Hostx64\x64\link.exe
```

---

## 🚀 Continue Tauri Setup

Setelah MSVC installed:

```powershell
# Install Tauri CLI (retry)
cargo install tauri-cli

# Should compile successfully now!
```

---

## 🆘 Troubleshooting

### "Installer tidak muncul"
```powershell
# Run manually:
Start-Process "$env:TEMP\vs_buildtools.exe"
```

### "Sudah punya Visual Studio"
Jika sudah install Visual Studio 2017/2019/2022:
- Buka "Visual Studio Installer"
- Modify installation
- Pilih "Desktop development with C++"
- Update

### "Download terlalu lama"
- Minimal space: 10GB free disk
- Internet: minimal 10Mbps
- Alternative: Install Visual Studio Community (lebih besar tapi include IDE)

### "Masih error link.exe after install"
```powershell
# Restart PowerShell
# Or manually add to PATH:
$env:Path += ";C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Tools\MSVC\14.xx.xxxxx\bin\Hostx64\x64"
```

---

## 📋 What Gets Installed?

| Component | Size | Purpose |
|-----------|------|---------|
| MSVC Compiler | ~2GB | C++ compilation |
| Windows SDK | ~3GB | Windows APIs |
| CMake | ~100MB | Build system |
| Other tools | ~1GB | Linkers, debuggers |
| **Total** | **~6GB** | Full C++ toolchain |

---

## ⏭️ Next Steps

1. ✅ **Wait for installer to complete** (10-20 min)
2. ✅ **Restart PowerShell**
3. ✅ **Verify**: `where.exe link.exe`
4. 🚀 **Continue**: Install Tauri CLI
5. 🦀 **Build**: Create Tauri project

---

**Current Status**: ⏳ Installer running
**ETA**: ~15-20 minutes
**Next**: Verify MSVC + Continue Tauri setup
