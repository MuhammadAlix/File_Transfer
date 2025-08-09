// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
// main.rs
mod file_client;
mod file_server;
use local_ip_address::local_ip;

#[tauri::command]
async fn start_receiver(save_path: String, app_handle: tauri::AppHandle) -> Result<(), String> {
    // Spawn a new async task so the main thread isn't blocked
    let app_handle_clone = app_handle.clone();
    tokio::spawn(async move {
        if let Err(e) = file_server::start_server(app_handle_clone, save_path).await {
            eprintln!("Server error: {:?}", e);
        }
    });

    Ok(())
}

#[tauri::command]
async fn send_file(
    file_path: String,
    target_ip: String,
    app_handle: tauri::AppHandle,
) -> Result<(), String> {
    let app_handle_clone = app_handle.clone();
    tokio::spawn(async move {
        if let Err(e) = file_client::send_file(app_handle_clone, file_path, target_ip).await {
            eprintln!("Send error: {:?}", e);
        }
    });
    Ok(())
}

#[tauri::command]
fn get_local_ip() -> Result<String, String> {
    match local_ip() {
        Ok(ip) => Ok(ip.to_string()),
        Err(e) => Err(format!("Could not get local IP: {}", e)),
    }
}


fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            start_receiver,
            send_file,
            get_local_ip
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
