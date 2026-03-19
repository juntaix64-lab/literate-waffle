import { useState, useEffect } from "react";
import Gallery from "./Gallery";
import Upload from "./Upload";
import "./App.css";

function App() {
  const [page, setPage] = useState("gallery");

  // Cloudinary Upload Widget script を先読み
  useEffect(() => {
    if (document.getElementById("cloudinary-widget-script")) return;
    const script = document.createElement("script");
    script.id = "cloudinary-widget-script";
    script.src = "https://upload-widget.cloudinary.com/global/all.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Photo Gallery</h1>
        <nav className="app-nav">
          <button
            className={page === "gallery" ? "active" : ""}
            onClick={() => setPage("gallery")}
          >
            ギャラリー
          </button>
          <button
            className={page === "upload" ? "active" : ""}
            onClick={() => setPage("upload")}
          >
            アップロード
          </button>
        </nav>
      </header>
      <main>
        {page === "gallery" ? <Gallery /> : <Upload />}
      </main>
    </div>
  );
}

export default App;
