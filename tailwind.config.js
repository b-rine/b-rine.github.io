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
                'tool-hardware': '#e0e0e0'
            }
        }
    }
};
