# 🦀 Tauri Setup Guide

## ✅ Prerequisites Installed

- [x] Rust toolchain (v1.101.0)
- [x] Cargo (Rust package manager)
- [ ] Tauri CLI (installing...)
- [x] Node.js & npm (already installed)
- [x] WebView2 (Windows 10/11 built-in)

---

## 🚀 Setup Steps

### Step 1: Install Tauri CLI (In Progress)

```bash
cargo install tauri-cli
```

**Status**: Currently installing (5-10 minutes)

---

### Step 2: Initialize Tauri in Existing Project

Manual setup karena project Svelte sudah ada:

#### 2.1 Install Tauri Dependencies

```bash
npm install --save-dev @tauri-apps/cli @tauri-apps/api
```

#### 2.2 Create `src-tauri/` Directory

```
src-tauri/
├─ src/
│   └─ main.rs
├─ Cargo.toml
├─ tauri.conf.json
├─ build.rs
└─ icons/
```

#### 2.3 Configure `tauri.conf.json`

```json
{
  "productName": "Berkasin",
  "identifier": "com.berkasin.app",
  "version": "0.1.0",
  "build": {
    "beforeDevCommand": "npm run dev",
    "beforeBuildCommand": "npm run build",
    "devUrl": "http://localhost:5173",
    "frontendDist": "../dist"
  },
  "app": {
    "windows": [
      {
        "title": "Berkasin",
        "width": 1200,
        "height": 800,
        "resizable": true,
        "fullscreen": false
      }
    ],
    "security": {
      "csp": null
    }
  }
}
```

#### 2.4 Create `src-tauri/Cargo.toml`

```toml
[package]
name = "berkasin"
version = "0.1.0"
edition = "2021"

[build-dependencies]
tauri-build = { version = "2", features = [] }

[dependencies]
tauri = { version = "2", features = ["shell-open"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"

[target.'cfg(windows)'.dependencies]
winapi = { version = "0.3", features = ["winuser", "shellapi"] }
```

#### 2.5 Create `src-tauri/src/main.rs`

```rust
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

#### 2.6 Create `src-tauri/build.rs`

```rust
fn main() {
    tauri_build::build()
}
```

---

### Step 3: Update `package.json`

Add Tauri scripts:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "tauri": "tauri",
    "tauri:dev": "tauri dev",
    "tauri:build": "tauri build"
  }
}
```

---

### Step 4: Test Launch

```bash
npm run tauri:dev
```

Expected: App window opens dengan Svelte UI

---

## 📝 Next: Manual Setup

Karena `create-tauri-app` tidak bisa overwrite existing project, saya akan:

1. Buat structure `src-tauri/` manual
2. Copy config files
3. Integrate dengan existing Vite + Svelte
4. Test launch

---

## 🔧 Commands Reference

```bash
# Development
npm run tauri:dev          # Run dev mode with hot reload

# Build
npm run tauri:build        # Build production app

# Tauri Info
cargo tauri info            # Check environment

# Update Tauri
cargo install tauri-cli --locked --force
```

---

**Status**: ⏳ Waiting for Tauri CLI installation to complete
**Next**: Manual project structure setup
