import { useState } from "react";
import photos from "./photos";
import "./Gallery.css";

export default function Gallery() {
  const [selected, setSelected] = useState(null);

  if (photos.length === 0) {
    return (
      <div className="gallery-empty">
        <p>まだ写真がありません。</p>
        <p>
          <code>src/photos.js</code> に写真のURLを追加してください。
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="gallery-grid">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className="gallery-item"
            onClick={() => setSelected(photo)}
          >
            <img src={photo.url} alt={photo.alt || ""} loading="lazy" />
            {photo.caption && (
              <p className="gallery-caption">{photo.caption}</p>
            )}
          </div>
        ))}
      </div>

      {selected && (
        <div className="lightbox" onClick={() => setSelected(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={selected.url} alt={selected.alt || ""} />
            {selected.caption && (
              <p className="lightbox-caption">{selected.caption}</p>
            )}
            <button className="lightbox-close" onClick={() => setSelected(null)}>
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}
