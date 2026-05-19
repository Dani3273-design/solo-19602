const BackgroundModule = (function() {
    let scene, camera, renderer;
    let stars = [];
    let starMeshes = [];
    let ocean;
    let sky;
    let underwater;
    let ambientLight;
    let sceneBrightness = 1.0;
    let targetBrightness = 1.0;

    const SKY_COLOR = 0x000000;
    const OCEAN_COLOR = 0x051525;
    const OCEAN_SIZE = 4000;
    const SKY_SIZE = 4000;

    function init(_scene, _camera, _renderer) {
        scene = _scene;
        camera = _camera;
        renderer = _renderer;

        createSky();
        createStars();
        createOcean();
        createLighting();
    }

    function createSky() {
        const skyGeometry = new THREE.SphereGeometry(SKY_SIZE, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
        const skyMaterial = new THREE.MeshBasicMaterial({
            color: SKY_COLOR,
            side: THREE.BackSide
        });
        sky = new THREE.Mesh(skyGeometry, skyMaterial);
        sky.position.y = 0;
        scene.add(sky);

        const underwaterGeometry = new THREE.SphereGeometry(SKY_SIZE, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
        const underwaterMaterial = new THREE.MeshBasicMaterial({
            color: OCEAN_COLOR,
            side: THREE.BackSide
        });
        underwater = new THREE.Mesh(underwaterGeometry, underwaterMaterial);
        underwater.position.y = 0;
        scene.add(underwater);
    }

    function createStars() {
        const staticStarCount = 500;
        const twinkleStarCount = 80;

        const staticPositions = new Float32Array(staticStarCount * 3);
        for (let i = 0; i < staticStarCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI * 0.45 + Math.PI * 0.05;
            const radius = SKY_SIZE * 0.95;
            staticPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            staticPositions[i * 3 + 1] = radius * Math.cos(phi) + 100;
            staticPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
        }
        const staticGeometry = new THREE.BufferGeometry();
        staticGeometry.setAttribute('position', new THREE.BufferAttribute(staticPositions, 3));
        const staticMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 1,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
        });
        const staticStars = new THREE.Points(staticGeometry, staticMaterial);
        scene.add(staticStars);

        for (let i = 0; i < twinkleStarCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI * 0.45 + Math.PI * 0.05;
            const radius = SKY_SIZE * 0.95;
            const x = radius * Math.sin(phi) * Math.cos(theta);
            const y = radius * Math.cos(phi) + 100;
            const z = radius * Math.sin(phi) * Math.sin(theta);

            const starSize = Math.random() * 2 + 2;
            const twinkleSpeed = Math.random() * 2 + 0.5;
            const twinkleOffset = Math.random() * Math.PI * 2;

            const starGeometry = new THREE.SphereGeometry(starSize, 8, 8);
            const starMaterial = new THREE.MeshBasicMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 1.0
            });
            const star = new THREE.Mesh(starGeometry, starMaterial);
            star.position.set(x, y, z);
            star.userData = { twinkleSpeed, twinkleOffset, baseSize: starSize };
            scene.add(star);
            stars.push(star);
        }
    }

    function createOcean() {
        const oceanGeometry = new THREE.PlaneGeometry(OCEAN_SIZE, OCEAN_SIZE, 64, 64);
        const oceanMaterial = new THREE.MeshStandardMaterial({
            color: OCEAN_COLOR,
            roughness: 0.8,
            metalness: 0.1,
            transparent: true,
            opacity: 0.95
        });

        ocean = new THREE.Mesh(oceanGeometry, oceanMaterial);
        ocean.rotation.x = -Math.PI / 2;
        ocean.position.y = 0;
        ocean.receiveShadow = true;
        scene.add(ocean);
    }

    function createLighting() {
        ambientLight = new THREE.AmbientLight(0x1a2a4a, 0.3);
        scene.add(ambientLight);

        const moonLight = new THREE.DirectionalLight(0x4466aa, 0.2);
        moonLight.position.set(100, 200, -100);
        scene.add(moonLight);
    }

    function update(deltaTime, elapsedTime) {
        stars.forEach(star => {
            const twinkle = Math.sin(elapsedTime * star.userData.twinkleSpeed + star.userData.twinkleOffset) * 0.5 + 0.5;
            star.material.opacity = 0.3 + twinkle * 0.7;
            const scale = 0.7 + twinkle * 0.6;
            star.scale.set(scale, scale, scale);
        });

        if (ocean) {
            const positions = ocean.geometry.attributes.position;
            for (let i = 0; i < positions.count; i++) {
                const x = positions.getX(i);
                const z = positions.getZ(i);
                const wave1 = Math.sin(x * 0.01 + elapsedTime * 0.5) * 0.5;
                const wave2 = Math.sin(z * 0.015 + elapsedTime * 0.3) * 0.3;
                const wave3 = Math.sin((x + z) * 0.008 + elapsedTime * 0.4) * 0.2;
                positions.setY(i, wave1 + wave2 + wave3);
            }
            positions.needsUpdate = true;
            ocean.geometry.computeVertexNormals();
        }

        sceneBrightness += (targetBrightness - sceneBrightness) * 0.02;

        if (sky) {
            const skyBrightness = sceneBrightness;
            sky.material.color.setRGB(
                0.001 * skyBrightness,
                0.001 * skyBrightness,
                0.02 * skyBrightness
            );
        }

        if (underwater) {
            const waterBrightness = sceneBrightness;
            underwater.material.color.setRGB(
                0.03 * waterBrightness,
                0.1 * waterBrightness,
                0.18 * waterBrightness
            );
        }

        if (ocean) {
            const oceanBrightness = sceneBrightness;
            ocean.material.color.setRGB(
                0.025 * oceanBrightness,
                0.09 * oceanBrightness,
                0.16 * oceanBrightness
            );
        }

        if (ambientLight) {
            ambientLight.intensity = 0.2 + 0.8 * sceneBrightness;
        }
    }

    function setBrightness(brightness) {
        targetBrightness = brightness;
    }

    function getOcean() {
        return ocean;
    }

    function getOceanY() {
        return ocean ? ocean.position.y : -20;
    }

    return {
        init,
        update,
        setBrightness,
        getOcean,
        getOceanY
    };
})();
