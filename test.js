const assert = require('assert').strict;
const fs = require('fs');
const vm = require('vm');
const test = require('node:test');

function loadPage() {
    const listeners = {};
    const year = {};
    const container = {
        offsetWidth: 320, offsetHeight: 320,
        getBoundingClientRect: () => ({ left: 0, top: 0 })
    };
    const document = {
        addEventListener(type, handler, options) {
            listeners[type] = { handler, options };
        },
        querySelectorAll: () => [],
        getElementById: id => ({ 'current-year': year, 'threejs-container': container })[id]
    };
    const page = { document, window: { innerWidth: 768, addEventListener: document.addEventListener, matchMedia: () => ({ matches: false }) } };
    vm.runInNewContext(fs.readFileSync('script.js', 'utf8'), page);
    return { page, listeners, year, start: listeners.DOMContentLoaded.handler };
}

test('touch tracking follows viewport changes without cancelling scrolling', () => {
    const { page, listeners, start } = loadPage();
    page.initThreeJS = page.initCubeMotion = () => {};
    page.window.innerWidth = 390;
    start();
    const { handler, options } = listeners.touchmove;
    const move = clientX => handler({
        touches: [{ clientX, clientY: 160 }],
        preventDefault: () => assert.fail('scroll blocked')
    });
    assert.equal(options.passive, true);

    page.window.innerWidth = 768;
    move(240);
    assert.equal(vm.runInContext('targetX', page), 0.25);

    page.window.innerWidth = 767;
    move(80);
    assert.equal(vm.runInContext('targetX', page), 0.25);
});

test('page setup continues when WebGL is unavailable', () => {
    const { page, listeners, year, start } = loadPage();
    page.initThreeJS = () => { throw new Error('WebGL unavailable'); };
    start();
    assert.equal(year.textContent, new Date().getFullYear());
    assert.equal(listeners.resize, undefined);
    assert.equal(listeners.touchmove, undefined);
});

test('activity candidates include every featured project', () => {
    const html = fs.readFileSync('index.html', 'utf8');
    const workflow = fs.readFileSync('.github/workflows/deploy.yml', 'utf8');
    const repos = workflow.match(/repos=\(([^)]+)\)/)[1].split(/\s+/);
    const projects = html.split('id="projects"')[1].split('</section>')[0];
    for (const [, name] of projects.matchAll(/href="https:\/\/github.com\/b-rine\/([\w-]+)"/g)) {
        assert.ok(repos.includes(name), name);
    }
    assert.ok(repos.includes('barnes-hut'));
});

test('styles.css covers every class in use (npm run build regenerates it)', () => {
    const html = fs.readFileSync('index.html', 'utf8');
    const css = html + fs.readFileSync('styles.css', 'utf8').replace(/\\(.)/g, '$1');
    const unstyled = ['group'];
    const used = new Set([...html.matchAll(/class="([^"]+)"/g), ...fs.readFileSync('script.js', 'utf8').matchAll(/className = '([^']+)'/g)]
        .flatMap(match => match[1].trim().split(/\s+/)));
    for (const name of used) assert.ok(unstyled.includes(name) || css.includes('.' + name), name);
});
