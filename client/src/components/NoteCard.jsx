
import { useState } from "react";
import axios from "axios";
import MarkdownPreview from "./MarkdownPreview";

function NoteCard({ note, onEdit, onDelete, projectId }) {
    const [loading, setLoading] = useState("");
    const [aiResult, setAiResult] = useState("");
    const [aiAction, setAiAction] = useState("");

    async function handleAIAction(action) {
        try {
            setLoading(action);
            setAiResult("");
            setAiAction(action);

            const token = localStorage.getItem("token");

            const response = await axios.post(
                `http://localhost:5000/api/gemini/${projectId}/${action}`,
                {
                    title: note.title,
                    content: note.content
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setAiResult(
                response.data.result ||
                response.data.explanation ||
                response.data.suggestion ||
                "No response received from Gemini."
            );

        } catch (error) {
            console.error("Gemini Error:", error);

            setAiResult(
                error.response?.data?.message ||
                "Unable to process your request. Please try again."
            );
        } finally {
            setLoading("");
        }
    }

    return (
        <div className="note-card">
            <div className="note-card-header">
                <div>
                    <h3>{note.title}</h3>

                    <p className="note-meta">
                        Created by {note.createdBy?.name || "Unknown"}
                    </p>
                </div>

                <span className="note-visibility">
                    {note.isPublic ? "Public" : "Private"}
                </span>
            </div>

            <MarkdownPreview content={note.content} />

            <div className="note-actions">
                <button onClick={() => onEdit(note)}>
                    Edit
                </button>

                <button
                    className="danger-button"
                    onClick={() => onDelete(note._id)}
                >
                    Delete
                </button>
            </div>

            <div className="ai-actions">
                <button
                    onClick={() => handleAIAction("explain")}
                    disabled={!!loading}
                >
                    {loading === "explain"
                        ? "Explaining..."
                        : "Explain this note"}
                </button>

                <button
                    onClick={() => handleAIAction("improve")}
                    disabled={!!loading}
                >
                    {loading === "improve"
                        ? "Suggesting..."
                        : "Suggest improvements"}
                </button>
            </div>

            {aiResult && (
                <div className="ai-result">
                    <h4>
                        {aiAction === "explain"
                            ? "Gemini Explanation"
                            : "Gemini Suggestions"}
                    </h4>

                    <MarkdownPreview content={aiResult} />
                </div>
            )}
        </div>
    );
}
export default NoteCard;