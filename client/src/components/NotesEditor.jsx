
import { useEffect, useMemo, useState } from "react";
import SimpleMDE from "react-simplemde-editor";
import "easymde/dist/easymde.min.css";
import MarkdownPreview from "./MarkdownPreview";

function NotesEditor({ onSave, editingNote, onCancel }) {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setTitle(editingNote?.title || "");
        setContent(editingNote?.content || "");
    }, [editingNote]);

    async function handleSubmit(e) {
        e.preventDefault();

        if (!title.trim() || !content.trim()) {
            return;
        }

        try {
            setLoading(true);

            await onSave({
                title: title.trim(),
                content: content.trim()
            });

            setTitle("");
            setContent("");
        } finally {
            setLoading(false);
        }
    }

    const editorOptions = useMemo(() => ({
        spellChecker: false,
        status: false,
        placeholder: "Write your Markdown content...",
        toolbar: [
            "bold",
            "italic",
            "heading",
            "|",
            "quote",
            "unordered-list",
            "ordered-list",
            "|",
            "link",
            "image",
            "code",
            "table",
            "|",
            "preview",
            "side-by-side",
            "fullscreen"
        ],
        minHeight: "200px"
    }), []);

    return (
        <div className="notes-editor">
            <h2>
                {editingNote ? "Edit Note" : "Create New Note"}
            </h2>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Enter note title"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    maxLength={100}
                    required
                />

                <SimpleMDE
                    value={content}
                    onChange={setContent}
                    options={editorOptions}
                />

                <div className="editor-actions">
                    <button
                        type="submit"
                        disabled={loading || !title.trim() || !content.trim()}
                    >
                        {loading
                            ? "Saving..."
                            : editingNote
                                ? "Update Note"
                                : "Save Note"}
                    </button>

                    {editingNote && (
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={onCancel}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <h3>Live Markdown Preview</h3>

            <MarkdownPreview content={content} />
        </div>
    );
}
export default NotesEditor;