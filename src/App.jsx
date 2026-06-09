import { useState,useEffect } from "react";
import axios from "axios";
import "./App.css";
function App() {
  const [file, setFile] = useState(null);
  const [jobId, setJobId] = useState("");
  const [status, setStatus] = useState("");
  const [videoId, setVideoId] = useState("");
  const [isFinished, setIsFinished] = useState(false);
  useEffect(() => {
  if (!jobId) return;

  const interval = setInterval(async () => {
    try {
      const response = await axios.get(
        `http://localhost:8000/status/${jobId}`
      );

      const currentStatus = response.data.status;

      if (currentStatus === "finished") {
        setStatus("Completed");
        setIsFinished(true);
        clearInterval(interval);
      } else {
        setStatus(currentStatus);
      }
    } catch (error) {
      console.error(error);
    }
  }, 2000);

  return () => clearInterval(interval);
}, [jobId]);
  const uploadVideo = async () => {
    if (!file) {
      alert("Please select a video");
      return;
    }
    setIsFinished(false);
    setStatus("Uploading...");

    const formData = new FormData();
    formData.append("file", file);

    try {
      setStatus("Uploading...");

      const response = await axios.post(
        "http://localhost:8000/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setJobId(response.data.job_id);
      setVideoId(response.data.video_id);
      setStatus("Queued");
    } catch (error) {
      console.error(error);
      setStatus("Upload Failed");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: "20px",
      }}
    >
      <h1>AI Video Subtitle Generator</h1>

      <label className="upload-area">

  📹 Upload Video

  <br />

  <small>
    {file
      ? file.name
      : "Click to choose a video"}
  </small>

  <input
    className="file-input"
    type="file"
    accept="video/*"
    onChange={(e) =>
      setFile(e.target.files[0])
    }
  />

</label>

      <button className="upload-btn" onClick={uploadVideo}>
        Generate Subtitles
      </button>

      {jobId && !isFinished && (
  <>
    <div className="spinner"></div>
    <p>{status}</p>
  </>
)}

{isFinished && (
  <p>✅ Complete</p>
)}

      {jobId && (
        <div>
          <p>Job ID:</p>
          <code>{jobId}</code>
        </div>
      )}
      {isFinished && (
  <div>
    <a className="download-btn"
      href={`http://localhost:8000/download/video/${videoId}`}
      target="_blank"
      rel="noreferrer"
    >
      Download Video
    </a>
  </div>
)}
    </div>
  );
}

export default App;