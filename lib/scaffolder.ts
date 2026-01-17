/**
 * Archie Scaffolder Logic
 * Generates a virtual project structure based on tech stack and design vibe.
 */

interface ProjectFile {
    name: string;
    content: string;
}

interface ProjectFolder {
    name: string;
    files: ProjectFile[];
    folders: ProjectFolder[];
}

export function generateScaffold(appName: string, techStack: string, vibe: string): ProjectFolder {
    const isNextJS = /next\.?js/i.test(techStack);
    const isFlutter = /flutter/i.test(techStack);

    const root: ProjectFolder = {
        name: appName.toLowerCase().replace(/\s+/g, '-'),
        files: [],
        folders: []
    };

    // Common package.json
    root.files.push({
        name: "package.json",
        content: JSON.stringify({
            name: root.name,
            version: "0.1.0",
            private: true,
            scripts: {
                dev: isNextJS ? "next dev" : "echo 'Run your dev command'",
                build: isNextJS ? "next build" : "echo 'Run your build command'",
            },
            dependencies: {
                "lucide-react": "latest",
                "clsx": "latest",
                "tailwind-merge": "latest"
            }
        }, null, 2)
    });

    if (isNextJS) {
        root.folders.push({
            name: "app",
            files: [
                { name: "layout.tsx", content: "// Main layout with vibe: " + vibe },
                { name: "page.tsx", content: "// Welcome to " + appName }
            ],
            folders: []
        });
        root.folders.push({
            name: "components",
            files: [],
            folders: [
                { name: "ui", files: [], folders: [] },
                { name: "shared", files: [], folders: [] }
            ]
        });
    } else if (isFlutter) {
        root.folders.push({
            name: "lib",
            files: [
                { name: "main.dart", content: "// Main entry for " + appName }
            ],
            folders: [
                { name: "screens", files: [], folders: [] },
                { name: "widgets", files: [], folders: [] }
            ]
        });
    } else {
        root.folders.push({
            name: "src",
            files: [],
            folders: [
                { name: "components", files: [], folders: [] },
                { name: "lib", files: [], folders: [] }
            ]
        });
    }

    return root;
}

/**
 * Helper to flatten a folder structure for easier export/preview
 */
export function flattenProject(folder: ProjectFolder, path = ""): Record<string, string> {
    const result: Record<string, string> = {};
    const currentPath = path ? `${path}/${folder.name}` : folder.name;

    folder.files.forEach(file => {
        result[`${currentPath}/${file.name}`] = file.content;
    });

    folder.folders.forEach(sub => {
        Object.assign(result, flattenProject(sub, currentPath));
    });

    return result;
}
