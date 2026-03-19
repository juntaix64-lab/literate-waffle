import { useState } from "react";
import "./Upload.css";

export default function Upload() {
  const [url, setUrl] = useState("");
  const [preview, setPreview] = useState(null);

  function handlePreview() {
    if (url.trim()) setPreview(url.trim());
  }

  return (
    <div className="upload-page">
      <div className="upload-section">
        <h2>写真のURLを取得する方法</h2>
        <ol className="steps">
          <li>
            <strong>GitHub の Issues を開く</strong>
            <br />
            このリポジトリか、適当な GitHub リポジトリの Issues ページへ
          </li>
          <li>
            <strong>「New issue」ボタンを押す</strong>
            <br />
            コメント入力欄に写真をドラッグ＆ドロップ（または貼り付け）
          </li>
          <li>
            <strong>URLをコピー</strong>
            <br />
            <code>https://github.com/user-attachments/assets/...</code>
            のようなURLが自動で入力される
          </li>
          <li>
            <strong>ここにURLを貼ってプレビュー確認</strong>
            <br />
            問題なければ、どこに追加するか教えてください
          </li>
        </ol>
      </div>

      <div className="upload-section">
        <h2>URLをプレビュー</h2>
        <div className="url-input-row">
          <input
            type="text"
            className="url-input"
            placeholder="https://github.com/user-attachments/assets/..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handlePreview()}
          />
          <button className="preview-btn" onClick={handlePreview}>
            確認
          </button>
        </div>

        {preview && (
          <div className="preview-result">
            <img src={preview} alt="preview" />
            <p className="preview-url">{preview}</p>
          </div>
        )}
      </div>
    </div>
  );
}
