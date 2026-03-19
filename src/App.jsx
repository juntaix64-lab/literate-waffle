import { useState } from "react";
import Gallery from "./Gallery";
import Upload from "./Upload";
import "./App.css";

function App() {
  const [page, setPage] = useState("gallery");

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
            写真を追加するには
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
