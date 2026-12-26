module.exports = {
    content: ['./index.html', './script.js'],
    theme: {
        extend: {
            fontFamily: {
                'inter': ['Inter', 'system-ui', 'sans-serif']
            },
            colors: {
                'company': '#a855f7',
                'company-hover': '#9333ea',
                'school': '#e0800D',
                'school-hover': '#ff8c1a',
                'tech-perception': '#06b6d4',
                'tech-edge': '#e0535B',
                'tech-gpu': '#76b900',
                'tech-physical-ai': '#ffa726',
                'lang-java': '#ffa726',
                'lang-python': '#ffd43b',
                'lang-cpp': '#86b6ea',
                'lang-angular': '#f06292',
                'tool-tensorrt': '#76b900',
                // brand hues, lightened where needed for neutral-950; onnx has no brand color
                'tool-onnx': '#a78bfa',
                'tool-hailort': '#0098c3',
                'tool-litert': '#6c7aff',
                'tool-gitlab': '#fc6d26',
                'tool-gstreamer': '#ed5c5a',
                'tool-bazel': '#43a047',
                'tool-kafka': '#ebecf0',
                'tool-hardware': '#e0e0e0',
                'tag-fastapi': '#00b39f',
                'tag-websocket': '#818cf8',
                'tag-javascript': '#f0db4f',
                'tag-webgl': '#ff4d6d',
                'tag-mpi': '#7c93c9',
                'tag-spring': '#2f9e44',
                'tag-h2': '#5b8def',
                'tag-react': '#61dafb',
                'tag-triton': '#76b900',
                'tag-qdrant': '#ff5275',
                'tag-postgresql': '#5c85a7',
                'tag-grafana': '#f46800',
                'tag-docker': '#2496ed'
            }
        }
    }
};
