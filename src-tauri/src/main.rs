// Prevents additional console window on Windows in release mode
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;

// Command to get file arguments passed from CLI or context menu
#[tauri::command]
fn get_launch_args() -> Vec<String> {
    std::env::args().collect()
}

// Command to open file with specific tool
#[tauri::command]
fn handle_file_open(app: tauri::AppHandle, file_path: String, tool: String) -> Result<(), String> {
    // Emit event to frontend with file path and tool
    app.emit("file-open", (file_path, tool))
        .map_err(|e| e.to_string())?;
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            // Parse command line arguments on startup
            let args: Vec<String> = std::env::args().collect();
            
            // Check if launched with file argument
            // Format: berkasin.exe --file "path" --tool "compress"
            if args.len() >= 3 {
                let mut file_path = String::new();
                let mut tool = String::new();
                
                for i in 0..args.len() {
                    if args[i] == "--file" && i + 1 < args.len() {
                        file_path = args[i + 1].clone();
                    }
                    if args[i] == "--tool" && i + 1 < args.len() {
                        tool = args[i + 1].clone();
                    }
                }
                
                if !file_path.is_empty() && !tool.is_empty() {
                    // Emit event to frontend after window is ready
                    let app_handle = app.handle().clone();
                    std::thread::spawn(move || {
                        std::thread::sleep(std::time::Duration::from_millis(500));
                        let _ = app_handle.emit("file-open", (file_path, tool));
                    });
                }
            }
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_launch_args, handle_file_open])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

