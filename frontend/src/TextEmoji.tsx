import { useMemo, useState } from "react";
import { SlackReaction } from "./EmojiEditor";
import { renderTextEmoji } from "./textEmojiCanvas";

export interface TextEmojiValue {
  text: string;
  color: string;
  used?: boolean;
  hidden?: boolean;
}

/** Looks and behaves like the image suggestions beside it. */
export function TextEmojiTile({ value, onUse, onHide }: {
  value: TextEmojiValue; onUse: () => void; onHide: () => void;
}) {
  const preview = useMemo(() => renderTextEmoji(value.text, value.color), [value.text, value.color]);
  return <div className="search-tile">
    <button className="select-image" onClick={onUse} aria-label={`Use text: ${value.text}`}>
      <img src={preview} alt="" />
      <span>Use text</span>
    </button>
    <button className="hide-result" onClick={onHide}>Hide result</button>
  </div>;
}

/** A local result: editing and downloading never use the image API. */
export function TextEmoji({ id, value, onChange }: {
  id: string; value: TextEmojiValue; onChange: (change: Partial<TextEmojiValue>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const preview = useMemo(() => renderTextEmoji(value.text, value.color), [value.text, value.color]);
  return <section id={id} className={`result-card text-emoji-result${editing ? " editing" : ""}`} aria-label="Text emoji">
    <h3>Text emoji</h3>
    <p className="muted">Transparent PNG · 128 × 128 · ready for Slack</p>
    <div className="result-previews">
      <img className="large-preview" src={preview} alt={`Text emoji: ${value.text}`} />
      <SlackReaction imageUrl={preview} />
    </div>
    <div className="result-actions">
      {value.text.trim() ? <a className="text-emoji-download" href={preview} download="text-emoji.png">Download PNG</a>
        : <span className="muted" role="status">Enter text to download.</span>}
      <button type="button" aria-expanded={editing} onClick={() => setEditing(!editing)}>
        {editing ? "Done editing" : "Edit text"}
      </button>
    </div>
    {editing && <div className="text-emoji-controls">
      <label>Wording and line breaks
        <textarea rows={3} value={value.text} onChange={e => onChange({text: e.target.value})} />
      </label>
      <label>Text color
        <input type="color" value={value.color} onChange={e => onChange({color: e.target.value})} />
      </label>
      <p className="muted">Text auto-fits as you type. Short words are clearest at Slack size.</p>
    </div>}
  </section>;
}
