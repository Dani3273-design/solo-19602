(function() {
    let scene, camera, renderer;
    let raycaster, mouse;
    let clock;
    let container;
    let isBright = false;

    function init() {
        container = document.getElementById('scene-container');
        
        scene = new THREE.Scene();
        
        camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 5000);
        camera.position.set(0, 30, 350);
        camera.lookAt(0, 0, 0);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.appendChild(renderer.domElement);

        raycaster = new THREE.Raycaster();
        mouse = new THREE.Vector2();
        clock = new THREE.Clock();

        BackgroundModule.init(scene, camera, renderer);
        MainModule.init(scene, camera, renderer);

        window.addEventListener('resize', onWindowResize);
        container.addEventListener('click', onMouseClick);
        container.addEventListener('touchstart', onTouchStart, { passive: false });

        animate();
    }

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function onMouseClick(event) {
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        checkCloudClick();
    }

    function onTouchStart(event) {
        event.preventDefault();
        if (event.touches.length > 0) {
            mouse.x = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
            checkCloudClick();
        }
    }

    function checkCloudClick() {
        raycaster.setFromCamera(mouse, camera);
        
        const clickableObjects = MainModule.getClickableObjects();
        const allMeshes = [];
        
        clickableObjects.forEach(group => {
            group.traverse((child) => {
                if (child.isMesh) {
                    allMeshes.push(child);
                }
            });
        });

        const intersects = raycaster.intersectObjects(allMeshes);
        
        if (intersects.length > 0) {
            if (MainModule.triggerCloudAnimation()) {
                toggleBrightness(true);
                
                setTimeout(() => {
                    toggleBrightness(false);
                }, 3500);
            }
        }
    }

    function toggleBrightness(bright) {
        isBright = bright;
        BackgroundModule.setBrightness(bright ? 3.0 : 1.0);
    }

    function animate() {
        requestAnimationFrame(animate);

        const deltaTime = clock.getDelta();
        const elapsedTime = clock.getElapsedTime();

        BackgroundModule.update(deltaTime, elapsedTime);
        MainModule.update(deltaTime, elapsedTime);

        renderer.render(scene, camera);
    }

    window.addEventListener('DOMContentLoaded', init);
})();
