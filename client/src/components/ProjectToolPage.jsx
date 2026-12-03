import { useEffect, useState } from "react";
import { getProjects } from "../services/api";

function ProjectToolPage({ title, children }) {

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        async function loadProjects() {
            try {
                const data = await getProjects();
                setProjects(data.projects || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        loadProjects();

    }, []);

    const selectedProject = projects[0] || null;

    if (loading) return <p>Loading projects...</p>;

    return (
        <div className="workspace-content">

            <h1>{title}</h1>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {selectedProject ? (
                children(selectedProject)
            ) : (
                <p>Please select a project to continue.</p>
            )}

        </div>
    );
}

export default ProjectToolPage;