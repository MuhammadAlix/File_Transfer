import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { open, save } from "@tauri-apps/plugin-dialog";
import "./App.css";

function App() {
  const [progress, setProgress] = useState("");
  const [receiverIp, setReceiverIp] = useState("");
  const [targetIp, setTargetIp] = useState("");
  const [filePath, setFilePath] = useState("");

  useEffect(() => {
    // Listen to progress events from backend
    listen("file-progress", (event) => {
      setProgress(event.payload);
    });

    // Fetch local IP for receiver
    invoke("get_local_ip").then(setReceiverIp).catch(console.error);
  }, []);

  const startReceiver = async () => {
    const savePath = await save({
      title: "Select where to save the incoming file",
    });
    if (!savePath) return;
    await invoke("start_receiver", { savePath });
  };

  const pickFile = async () => {
    const selected = await open({
      multiple: false,
      title: "Select a file to send",
    });
    if (selected) setFilePath(selected);
  };

  const sendFile = async () => {
    if (!filePath || !targetIp) {
      alert("Please select a file and enter target IP");
      return;
    }
    await invoke("send_file", { filePath, targetIp });
  };

  return (
    <div className="container">
      <h1>File Transfer</h1>
      <div>
        <h2>Receiver</h2>
        <p>Your IP: {receiverIp || "Loading..."}</p>
        <button onClick={startReceiver}>Start Receiver</button>
      </div>
      <hr />
      <div>
        <h2>Sender</h2>
        <input
          type="text"
          placeholder="Target IP address"
          value={targetIp}
          onChange={(e) => setTargetIp(e.target.value)}
        />
        <div>
          <button onClick={pickFile}>Select File</button>
          {filePath && <p>Selected: {filePath}</p>}
          <button onClick={sendFile}>Send File</button>

        </div>
      </div>
      <hr />
      <p>{progress}</p>
    </div>
  );
}

export default App;
