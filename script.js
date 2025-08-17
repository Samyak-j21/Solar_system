// 1. Scene Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000); // Set up camera angles
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('solar-system-container').appendChild(renderer.domElement); // Create the 3D canvas

// Adjust camera position to get a good view of the solar system
camera.position.set(0, 50, 100);
camera.lookAt(0, 0, 0); // Look at the center where the Sun will be

// 2. Lighting
// Realistic lighting is essential for a convincing 3D scene
const ambientLight = new THREE.AmbientLight(0x333333, 1); // Soft ambient light to illuminate all sides
scene.add(ambientLight);

// Point light representing the Sun's light source
const pointLight = new THREE.PointLight(0xFFFFFF, 2, 500); // White light, intensity 2, effective up to 500 units
pointLight.position.set(0, 0, 0); // Position the light at the Sun's center
scene.add(pointLight);

// 3. Sun Creation
// The Sun at the center of the scene
const sunGeometry = new THREE.SphereGeometry(10, 64, 64); // Larger sphere with more segments for smoother appearance
const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xFFFF00 });  // MeshBasicMaterial for the sun, as it doesnt react to light
const sun = new THREE.Mesh(sunGeometry, sunMaterial);   // Creating Sun Mesh
scene.add(sun);

// Planet Data (Including a selfRotationSpeed for each planet)
// All 8 planets orbiting around the Sun (Mercury to Neptune)
const planetData = [
    { name: "Mercury", size: 0.5, color: 0x8A8A8A, orbitRadius: 20, orbitSpeed: 0.0479, selfRotationSpeed: 0.005 },
    { name: "Venus", size: 0.8, color: 0xE8C46F, orbitRadius: 30, orbitSpeed: 0.0350, selfRotationSpeed: 0.003 },
    { name: "Earth", size: 1, color: 0x0000FF, orbitRadius: 40, orbitSpeed: 0.0298, selfRotationSpeed: 0.02 },
    { name: "Mars", size: 0.6, color: 0xFF0000, orbitRadius: 50, orbitSpeed: 0.0241, selfRotationSpeed: 0.018 },
    { name: "Jupiter", size: 3, color: 0xFFA500, orbitRadius: 70, orbitSpeed: 0.0131, selfRotationSpeed: 0.03 },
    { name: "Saturn", size: 2.5, color: 0xD2B48C, orbitRadius: 90, orbitSpeed: 0.0097, selfRotationSpeed: 0.025 },
    { name: "Uranus", size: 1.8, color: 0xADD8E6, orbitRadius: 110, orbitSpeed: 0.0068, selfRotationSpeed: 0.015 },
    { name: "Neptune", size: 1.7, color: 0x4169E1, orbitRadius: 130, orbitSpeed: 0.0054, selfRotationSpeed: 0.016 }
];

const planets = [];
const planetMeshes = {}; // To easily access planet meshes by name 

// 4. Create Planets and their Orbits
// Create the 3D objects (spheres for planets)
planetData.forEach(data => {
    const planetGeometry = new THREE.SphereGeometry(data.size, 32, 32);

    // Used MeshLambertMaterial or MeshPhongMaterial for planets so they react to the Sun's light
    const planetMaterial = new THREE.MeshLambertMaterial({ color: data.color });
    const planet = new THREE.Mesh(planetGeometry, planetMaterial);

    // Create an Object3D to act as the orbital pivot for each planet.
    // This allows the planet to be positioned (e.g., along the x-axis) and then
    // the pivot rotated to simulate orbit around the origin (Sun).
    const planetOrbit = new THREE.Object3D();
    planetOrbit.add(planet); // Adding the planet mesh to its orbit pivot
    scene.add(planetOrbit); // Adding the orbit pivot to the scene

    // Position the planet relative to its orbit pivot.
    // It's placed at 'data.orbitRadius' along the X-axis, and then the pivot rotates it.
    planet.position.set(data.orbitRadius, 0, 0);

    planets.push({
        mesh: planet,    // Actual planet Mesh
        orbit: planetOrbit,    // Orbit pivot
        orbitRadius: data.orbitRadius, // Radius of orbit Path
        orbitSpeed: data.orbitSpeed, // Default speed for each planet
        currentOrbitAngle: 0, // Keeps track of the current orbital position
        name: data.name,           // Name of planet
        selfRotationSpeed: data.selfRotationSpeed          // Speed of self rotation
    });
    planetMeshes[data.name] = planet;
});

// 5. Speed Control Feature (JavaScript)
// Implement a control panel on the page that allows users to adjust the orbital speed
const controlsDiv = document.getElementById('controls');

planets.forEach(planet => {
    const controlGroup = document.createElement('div');
    controlGroup.className = 'planet-control';

    const label = document.createElement('label');
    label.textContent = `${planet.name} Speed:`;
    controlGroup.appendChild(label);

    const slider = document.createElement('input'); // Use sliders for each planet
    slider.type = 'range'; // Input type range
    slider.min = '0.0001'; // Allow very slow speeds
    slider.max = '0.1';    // Allow faster speeds
    slider.step = '0.00001'; // Finer control for speed adjustments
    slider.value = planet.orbitSpeed; // Set initial slider value to default orbit speed
    slider.oninput = (event) => {
        planet.orbitSpeed = parseFloat(event.target.value); // When speed is changed, animation should reflect it immediately
    };
    controlGroup.appendChild(slider);
    controlsDiv.appendChild(controlGroup);
});

// 6. Animation Loop
// Animate planetary orbits using THREE.Clock, requestAnimationFrame
const clock = new THREE.Clock(); // Used to get delta time for frame-rate independent animation
let animationPaused = false; // State variable for pause/resume functionality
let animationFrameId; // To store the ID returned by requestAnimationFrame

function animate() {
    if (animationPaused) return; // If animation is paused, exit the function
    animationFrameId = requestAnimationFrame(animate); // Request the next animation frame

    const deltaTime = clock.getDelta(); // Time elapsed since the last frame (in seconds)

    // Rotate the Sun (optional but adds realism)
    // Scale rotation by deltaTime to ensure consistent speed across different frame rates
    sun.rotation.y += 0.005 * deltaTime * 60; // Multiplier of 60 to make the speed more noticeable

    // Animate planet orbits and self-rotations
    planets.forEach(planet => {
        // Update orbit angle based on speed and delta time
        // The '50' is a multiplier to make the default speeds visually appropriate
        planet.currentOrbitAngle += planet.orbitSpeed * deltaTime * 50;

        // Update the orbit pivot's rotation, which moves the planet around the Sun
        planet.orbit.rotation.y = planet.currentOrbitAngle;

        // Simulate planet's self-rotation
        planet.mesh.rotation.y += planet.selfRotationSpeed * deltaTime * 60; // Scale with deltaTime
    });

    renderer.render(scene, camera); // Render the scene with the current camera view
}

// Start the animation loop
animate();

// Handle window resizing for responsiveness
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight; // Update camera aspect ratio
    camera.updateProjectionMatrix(); // Update camera's projection matrix
    renderer.setSize(window.innerWidth, window.innerHeight); // Resize the renderer
});

// Pause/Resume Animation Button (Bonus Feature)
const pauseButton = document.createElement('button');
pauseButton.id = 'pause-resume-button';
pauseButton.textContent = 'Pause Animation'; // Initial text
document.body.appendChild(pauseButton);// We can Add button to body 

pauseButton.addEventListener('click', () => {
    animationPaused = !animationPaused; // Toggle the paused state
    if (!animationPaused) {
        pauseButton.textContent = 'Pause Animation';
        animate(); // Resume animation by calling animate again
    } else {
        pauseButton.textContent = 'Resume Animation';
        cancelAnimationFrame(animationFrameId); // Pause animation by canceling the next frame request
    }
});

// Background Stars (Bonus Feature)
function addStars() {
    const starGeometry = new THREE.BufferGeometry();
    const starMaterial = new THREE.PointsMaterial({ color: 0xFFFFFF, size: 0.3 }); // Smaller stars

    const vertices = [];
    for (let i = 0; i < 20000; i++) { // More stars for a denser field
        const x = (Math.random() - 0.5) * 2000; // Spread stars over a large volume
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        vertices.push(x, y, z);
    }
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
}
addStars(); // Call the function to add stars to the scene
