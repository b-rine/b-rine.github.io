module.exports = {
    content: ['./index.html', './script.js'],
    theme: {
        extend: {
            fontFamily: {
                'inter': ['Inter', 'system-ui', 'sans-serif']
            },
            colors: {
                'company': '#a855f7',
                'company-hover': '#c084fc',
                'school': '#e0800D',
                'school-hover': '#ff8c1a',
                'tech-perception': '#06b6d4',
                'tech-edge': '#e0535B',
                'tech-gpu': '#76b900',
                'tech-physical-ai': '#ffa726',
                'lang-python': '#ffd43b',
                'lang-cpp': '#86b6ea',
                'tool-tensorrt': '#76b900',
                // brand hues, lightened where needed for neutral-950; onnx has no brand color
                'tool-onnx': '#a78bfa',
                'tool-hailort': '#0098c3',
                'tool-litert': '#6c7aff',
                'tool-gitlab': '#fc6d26',
                'tool-gstreamer': '#ed5c5a',
                'tool-bazel': '#43a047',
                'tool-hardware': '#e0e0e0',
                // brand hues at 40% over zinc-400; cpp and mpi are pale, so set by hand
                'tag-kafka': '#bfbfc6',
                'tag-fastapi': '#61a8a6',
                'tag-websocket': '#9499c9',
                'tag-javascript': '#c1b886',
                'tag-webgl': '#c77f92',
                'tag-cpp': '#7aa6d6',
                'tag-mpi': '#8c96e0',
                'tag-java': '#c7a375',
                'tag-spring': '#73a081',
                'tag-angular': '#c188a0',
                'tag-h2': '#8599c6',
                'tag-react': '#87b8ca',
                'tag-triton': '#90ab66',
                'tag-qdrant': '#c78195',
                'tag-postgresql': '#8596a9',
                'tag-grafana': '#c28a66',
                'tag-docker': '#6f9dc5'
            }
        }
    }
};
