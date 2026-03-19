import { useEffect, useRef, useState } from "react";
import "./Upload.css";

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export default function Upload() {
  const widgetRef = useRef(null);
  const [uploaded, setUploaded] = useState([]);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    if (!window.cloudinary) return;
    widgetRef.current = window.cloudinary.createUploadWidget(
      {
        cloudName: CLOUD_NAME,
        uploadPreset: UPLOAD_PRESET,
        multiple: true,
        sources: ["local", "camera"],
        language: "ja",
      },
      (error, result) => {
        if (!error && result.event === "success") {
          setUploaded((prev) => [
            ...prev,
            { url: result.info.secure_url, publicId: result.info.public_id },
          ]);
        }
      }
    );
  }, []);

  function openWidget() {
    widgetRef.current?.open();
  }

  async function copyUrl(url) {
    await navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(null), 2000);
  }

  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    return (
      <div className="upload-setup-notice">
        <h2>Cloudinary の設定が必要です</h2>
        <p>
          <code>.env</code> ファイルに以下を追加してください：
        </p>
        <pre>{`VITE_CLOUDINARY_CLOUD_NAME=あなたのCloud Name
VITE_CLOUDINARY_UPLOAD_PRESET=あなたのUpload Preset`}</pre>
      </div>
    );
  }

  return (
    <div className="upload-page">
      <script
        src="https://upload-widget.cloudinary.com/global/all.js"
        async
      />

      <div className="upload-header">
        <h2>写真をアップロード</h2>
        <p>アップロード後にURLをコピーして使ってください。</p>
        <button className="upload-btn" onClick={openWidget}>
          写真を選ぶ
        </button>
      </div>

      {uploaded.length > 0 && (
        <div className="uploaded-list">
          <h3>アップロード済み（{uploaded.length}枚）</h3>
          <div className="uploaded-grid">
            {uploaded.map((item) => (
              <div key={item.publicId} className="uploaded-item">
                <img src={item.url} alt="" />
                <div className="uploaded-url">
                  <span className="url-text">{item.url}</span>
                  <button
                    className={`copy-btn ${copied === item.url ? "copied" : ""}`}
                    onClick={() => copyUrl(item.url)}
                  >
                    {copied === item.url ? "コピー済み ✓" : "URLをコピー"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
