import React, { useEffect, useState } from "react";
import { listen, invoke } from "@tauri-apps/api";

export default function TransferUI() {
  const [logs, setLogs] = useState([]);
  useEffect(() => {
    const unlistenProgress = listen("transfer-progress", (event) => {
      setLogs((l) => [...l, `progress: ${JSON.stringify(event.payload)}`]);
    });
    const unlistenComplete = listen("transfer-complete", (event) => {
      setLogs((l) => [...l, `complete: ${JSON.stringify(event.payload)}`]);
    });
    const unlistenSent = listen("transfer-sent", (event) => {
      setLogs((l) => [...l, `sent: ${JSON.stringify(event.payload)}`]);
    });
    const unlistenErrors = listen("transfer-error", (event) => {
      setLogs((l) => [...l, `error: ${JSON.stringify(event.payload)}`]);
    });

    return () => {
      unlistenProgress.then(f => f());
      unlistenComplete.then(f => f());
      unlistenSent.then(f => f());
      unlistenErrors.then(f => f());
    };
  }, []);

  const startReceiver = async () => {
    // use a file picker or text inputs for directory/port in your real UI
    const port = 5000;
    const outputDir = "C:\\Users\\user\\Downloads"; // or choose via Tauri file dialog
    const res = await invoke("start_receiver", { port, outputDir });
    setLogs(l => [...l, `receiver: ${res}`]);
  };

  const sendFile = async () => {
    const addr = "192.168.1.23"; // replace with receiver IP
    const port = 5000;
    const filePath = "C:\\Users\\user\\Desktop\\large_file.bin"; // pick via Tauri file picker
    const res = await invoke("send_file", { addr, port, filePath });
    setLogs(l => [...l, `sender: ${res}`]);
  };

  return (
    <div>
      <h3>LAN File Transfer</h3>
      <button onClick={startReceiver}>Start Receiver (listen on 0.0.0.0:5000)</button>
      <button onClick={sendFile}>Send File</button>
      <div style={{whiteSpace: "pre-wrap", marginTop: 10}}>
        {logs.map((line, idx) => <div key={idx}>{line}</div>)}
      </div>
    </div>
  );
}
