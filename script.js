// ThreeJS Scene Setup
let scene, camera, renderer, cube;
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;

// Initialize ThreeJS
function initThreeJS() {
    const container = document.getElementById('threejs-container');
    
    // Create scene
    scene = new THREE.Scene();
    
    // Create camera
    camera = new THREE.PerspectiveCamera(75, container.offsetWidth / container.offsetHeight, 0.1, 1000);
    camera.position.z = 5;
    
    // Create renderer with mobile optimizations
    renderer = new THREE.WebGLRenderer({ 
        alpha: true, 
        antialias: true,
        stencil: false,
        depth: false
    });
    renderer.setSize(container.offsetWidth, container.offsetHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit pixel ratio for performance
    renderer.setClearColor(0x000000, 0); // Transparent background
    container.appendChild(renderer.domElement);
    
    // Create cube geometry and material
    const geometry = new THREE.BoxGeometry(2, 2, 2);
    const material = new THREE.MeshBasicMaterial({ 
        color: 0x71717a,
        wireframe: true,
        transparent: true,
        opacity: 0.9
    });
    
    cube = new THREE.Mesh(geometry, material);
    scene.add(cube);
}

// Handle mouse movement
function onMouseMove(event) {
    updateCubeTarget(event.clientX, event.clientY);
}

// Handle touch movement (only for desktop/tablet)
function onTouchMove(event) {
    if (window.innerWidth >= 768 && event.touches.length > 0) {
        updateCubeTarget(event.touches[0].clientX, event.touches[0].clientY);
    }
}

// Update cube target position (shared by mouse and touch)
function updateCubeTarget(clientX, clientY) {
    // Get mouse/touch position relative to the container
    const container = document.getElementById('threejs-container');
    const rect = container.getBoundingClientRect();
    
    // Normalize coordinates to -1 to 1 range
    mouseX = ((clientX - rect.left) / container.offsetWidth) * 2 - 1;
    mouseY = -((clientY - rect.top) / container.offsetHeight) * 2 + 1;
    
    // Set target positions for smooth movement
    targetX = mouseX * 0.5;
    targetY = mouseY * 0.5;
}

function drawCube(now) {
    const scale = 1 + Math.sin(now * 0.001) * 0.1;
    cube.scale.set(scale, scale, scale);
    cube.material.color.setHSL((now * 0.0001) % 1, 0.3, 0.6);
    renderer.render(scene, camera);
}

let frame = 0;
let lastFrame = 0;

function animate(time) {
    // Frame-rate independent: one step is a 60 Hz frame.
    const steps = Math.min(time - lastFrame, 50) / (1000 / 60);
    const ease = 1 - Math.pow(0.95, steps);
    lastFrame = time;

    cube.rotation.x += (targetY - cube.rotation.x) * ease;
    cube.rotation.y += (targetX - cube.rotation.y) * ease;
    cube.rotation.z += 0.01 * steps;

    drawCube(Date.now());
    frame = requestAnimationFrame(animate);
}

// Animate only while the cube is on screen and motion is welcome.
function initCubeMotion() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let onScreen = true;

    function update() {
        cancelAnimationFrame(frame);
        if (reduced.matches) {
            cube.rotation.set(0.4, 0.6, 0);
            drawCube(0);
        } else if (onScreen) {
            lastFrame = performance.now();
            frame = requestAnimationFrame(animate);
        }
    }

    new IntersectionObserver(entries => {
        onScreen = entries[entries.length - 1].isIntersecting;
        update();
    }).observe(document.getElementById('threejs-container'));
    reduced.addEventListener('change', update);
    window.addEventListener('resize', () => {
        onWindowResize();
        if (reduced.matches) drawCube(0);
    });
    update();
}

// Handle window resize
function onWindowResize() {
    const container = document.getElementById('threejs-container');
    camera.aspect = container.offsetWidth / container.offsetHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.offsetWidth, container.offsetHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    try {
        initThreeJS();
        initCubeMotion();
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('touchmove', onTouchMove, { passive: true });
    } catch (error) {
        console.warn('Could not start the 3D cube', error);
    }

    initSectionFadeIn();
    initNavHighlight();
    initCardSpotlight();
    initRecentActivity();

    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
});

// Show which featured repos were pushed to most recently, from a static
// JSON file generated at deploy time (see .github/workflows/deploy.yml) —
// never a live client-side GitHub API call, which would hit a 60 req/hr
// per-visitor-IP rate limit. Scoped to only the repos already featured as
// project cards; silently does nothing if the file is missing or empty
// rather than showing a broken or empty line.
async function initRecentActivity() {
    const el = document.getElementById('recent-activity');
    if (!el) return;

    try {
        const res = await fetch('./data/github-activity.json', { cache: 'no-store' });
        if (!res.ok) return;

        const repoNames = await res.json();
        if (!Array.isArray(repoNames) || repoNames.length === 0) return;

        el.textContent = '';
        el.append('recently active: ');
        repoNames.forEach((name, i) => {
            if (i > 0) el.append(' · ');
            const link = document.createElement('a');
            link.href = 'https://github.com/b-rine/' + name;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = name;
            link.className = 'text-zinc-400 hover:text-white no-underline hover:underline transition-colors';
            el.appendChild(link);
        });
        el.classList.remove('hidden');
    } catch (e) {
        // Decorative feature — fail silently rather than surface a broken UI.
    }
}

// Cursor-following spotlight on project cards. Skipped entirely on touch
// devices (no meaningful cursor) and when the user prefers reduced motion.
function initCardSpotlight() {
    const spotlights = document.querySelectorAll('.card-spotlight');
    if (!spotlights.length) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    spotlights.forEach(spotlight => {
        const card = spotlight.closest('a');
        if (!card) return;

        card.addEventListener('mousemove', function (e) {
            const rect = card.getBoundingClientRect();
            spotlight.style.setProperty('--spot-x', ((e.clientX - rect.left) / rect.width * 100) + '%');
            spotlight.style.setProperty('--spot-y', ((e.clientY - rect.top) / rect.height * 100) + '%');
        });
    });
}

// Highlight the nav link for whichever section is currently at the top of
// the viewport as the user scrolls.
function initNavHighlight() {
    const navLinks = document.querySelectorAll('[data-nav-link]');
    if (!navLinks.length) return;

    const sections = [...navLinks]
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);
    if (!sections.length) return;

    const setActive = (hash) => {
        navLinks.forEach(link => {
            const isActive = link.getAttribute('href') === hash;
            link.classList.toggle('text-white', isActive);
            link.classList.toggle('text-zinc-400', !isActive);
        });
    };

    // One pixel more than the sections' scroll margin, or the section that
    // ends where the target starts would still count as in view.
    const bandTop = 65;

    function update() {
        const root = document.documentElement;
        const atBottom = window.scrollY > 0 &&
            window.innerHeight + window.scrollY >= root.scrollHeight - 2;
        // The last sections may be too short to ever scroll up into the band.
        const stuck = sections.filter(section => section.getBoundingClientRect().top > bandTop);
        if (atBottom && stuck.length) {
            const chosen = stuck.find(section => '#' + section.id === window.location.hash);
            setActive('#' + (chosen || stuck[stuck.length - 1]).id);
            return;
        }

        const current = sections.find(section => {
            const { top, bottom } = section.getBoundingClientRect();
            return bottom > bandTop && top < window.innerHeight * 0.4;
        });
        setActive(current ? '#' + current.id : null);
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', update);
    update();
}

// Fade sections in as they scroll into view. The hidden state is added here
// rather than in the stylesheet so the page stays readable if this never runs.
function initSectionFadeIn() {
    const sections = document.querySelectorAll('main > section');
    if (!sections.length) return;

    sections.forEach(section => section.classList.add('pre-fade'));

    // Let the browser paint the hidden state before transitions are enabled,
    // otherwise the first sections animate from nothing on load.
    requestAnimationFrame(() => {
        sections.forEach(section => section.classList.add('fade-ready'));
    });

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0,
        // The huge top margin extends the root far above the viewport so a
        // section jumped past (End key, fast scroll, deep link) still counts as
        // intersecting. Without it, such a section never fires and stays hidden.
        rootMargin: '9999px 0px -50px 0px'
    });

    sections.forEach(section => observer.observe(section));
}

// Add some console art for fun (optional)
console.log(`
    ╔══════════════════════════════════════╗
    ║          Welcome to my Portfolio!     ║
    ║                                      ║
    ║    Built with ❤️ and ThreeJS         ║
    ╚══════════════════════════════════════╝
`);

// Performance monitoring (optional)
if (typeof performance !== 'undefined') {
    window.addEventListener('load', function() {
        setTimeout(function() {
            const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
            console.log(`Portfolio loaded in ${loadTime}ms`);
        }, 0);
    });
}
