use std::{fs::File, io::Write};
use tauri::{AppHandle, Emitter};
use tokio::{net::TcpListener, io::AsyncReadExt};

pub async fn start_server(app_handle: AppHandle, save_path: String) -> Result<(), String> {
    let listener = TcpListener::bind("0.0.0.0:5000").await
        .map_err(|e| e.to_string())?;

    println!("Receiver listening on 0.0.0.0:5000");

    loop {
        let (mut socket, addr) = listener.accept().await
            .map_err(|e| e.to_string())?;
        println!("Connection from: {:?}", addr);

        let save_path_clone = save_path.clone();
        let app_handle_clone = app_handle.clone();

        tokio::spawn(async move {
            let mut file = File::create(&save_path_clone).expect("Unable to create file");
            let mut buffer = vec![0u8; 4096];
            let mut total_bytes = 0u64;

            loop {
                match socket.read(&mut buffer).await {
                    Ok(0) => break, // Connection closed
                    Ok(n) => {
                        file.write_all(&buffer[..n]).unwrap();
                        total_bytes += n as u64;
                        let _ = app_handle_clone.emit("file-progress", format!("Received {} bytes", total_bytes));
                    }
                    Err(e) => {
                        eprintln!("Read error: {:?}", e);
                        break;
                    }
                }
            }
            println!("File saved to {}", save_path_clone);
        });
    }
}
