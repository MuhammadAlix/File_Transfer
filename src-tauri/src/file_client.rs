use std::{fs::File, io::Read};
use tauri::{AppHandle, Emitter};
use tokio::net::TcpStream;
use tokio::io::AsyncWriteExt;

pub async fn send_file(app_handle: AppHandle, file_path: String, target_ip: String) -> Result<(), String> {
    let addr = format!("{}:5000", target_ip);
    let mut stream = TcpStream::connect(&addr).await
        .map_err(|e| e.to_string())?;

    let mut file = File::open(&file_path).map_err(|e| e.to_string())?;
    let mut buffer = vec![0u8; 4096];
    let mut total_bytes = 0u64;

    loop {
        let n = file.read(&mut buffer).map_err(|e| e.to_string())?;
        if n == 0 {
            break;
        }
        stream.write_all(&buffer[..n]).await.map_err(|e| e.to_string())?;
        total_bytes += n as u64;
        let _ = app_handle.emit("file-progress", format!("Sent {} bytes", total_bytes));
    }

    Ok(())
}
