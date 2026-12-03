
import { useEffect, useState } from "react";
import { getProjectFiles, deleteFile } from "../services/api";
import axios from "axios";

function FileList({ projectId, refreshKey }) {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [explainingFile, setExplainingFile] = useState("");
    const [explanation, setExplanation] = useState("");
    const [explanationFile, setExplanationFile] = useState("");

    async function loadFiles() {
        try {
            setError("");
            const data = await getProjectFiles(projectId);
            setFiles(data.files || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadFiles();
    }, [projectId, refreshKey]);

    async function handleDelete(fileId) {
        if (!window.confirm("Delete this file?")) return;

        try {
            await deleteFile(projectId, fileId);

            setFiles(prev =>
                prev.filter(file => file._id !== fileId)
            );
        } catch (err) {
            setError(err.message);
        }
    }

    async function handleExplainCode(file) {
        try {
            setExplainingFile(file._id);
            setExplanation("");
            setExplanationFile(file._id);

            const supportedExtensions = [
                ".js", ".jsx", ".ts", ".tsx",
                ".py", ".java", ".cpp", ".c",
                ".html", ".css", ".json",
                ".md", ".txt"
            ];

            const extension = file.originalName
                .slice(file.originalName.lastIndexOf("."))
                .toLowerCase();

            if (!supportedExtensions.includes(extension)) {
                throw new Error("This file type is not supported.");
            }

            const fileResponse = await axios.get(file.fileUrl, {
                responseType: "text"
            });

            const sourceCode = fileResponse.data;

            if (typeof sourceCode !== "string" || !sourceCode.trim()) {
                throw new Error("Unable to read the file content.");
            }

            const token = localStorage.getItem("token");

            const response = await axios.post(
                `http://localhost:5000/api/gemini/${projectId}/explain`,
                {
                    content: sourceCode,
                    fileName: file.originalName
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setExplanation(
                response.data.result ||
                response.data.explanation ||
                "No explanation received."
            );

        } catch (err) {
            console.error("Code explanation error:", err);

            setExplanation(
                err.response?.data?.message ||
                err.message ||
                "Unable to explain this file."
            );
        } finally {
            setExplainingFile("");
        }
    }

    if (loading) return <p>Loading files...</p>;

    return (
        <section className="file-list">
            <h3>Project Files ({files.length})</h3>

            {error && <p className="error-message">{error}</p>}

            {files.length === 0 ? (
                <p>No files uploaded yet.</p>
            ) : (
                files.map(file => (
                    <div className="file-card" key={file._id}>
                        <div>
                            <strong>{file.originalName}</strong>

                            <p>
                                Uploaded by:{" "}
                                {file.uploadedBy?.name || "Unknown"}
                            </p>

                            <p>
                                {(file.size / 1024).toFixed(2)} KB
                            </p>
                        </div>

                        {file.mimeType?.startsWith("image/") &&
                            file.resourceType === "image" && (
                                <img
                                    src={file.fileUrl}
                                    alt={file.originalName}
                                    className="file-preview"
                                />
                            )}

                        {file.mimeType?.startsWith("text/") && (
                            <a
                                href={file.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Open Text File
                            </a>
                        )}

                        <a
                            href={file.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Download / Open
                        </a>

                        <div className="file-actions">
                            <button
                                onClick={() => handleExplainCode(file)}
                                disabled={!!explainingFile}
                            >
                                {explainingFile === file._id
                                    ? "Explaining..."
                                    : "Explain this code"}
                            </button>

                            <button
                                className="danger-button"
                                onClick={() => handleDelete(file._id)}
                            >
                                Delete
                            </button>
                        </div>

                        {explanationFile === file._id && explanation && (
                            <div className="ai-result">
                                <h4>Gemini Code Explanation</h4>
                                <pre>{explanation}</pre>
                            </div>
                        )}
                    </div>
                ))
            )}
        </section>
    );
}

export default FileList;