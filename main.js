const MainModule = (function() {
    let scene, camera, renderer;
    let lighthouse, lightBeam;
    let sailboat;
    let cloudLeft, cloudRight;
    let moon;
    let cloudGroup;
    let cloudState = 'closed';
    let cloudTimer = 0;
    let clickableObjects = [];

    function init(_scene, _camera, _renderer) {
        scene = _scene;
        camera = _camera;
        renderer = _renderer;

        createLighthouse();
        createSailboat();
        createMoon();
        createClouds();
    }

    function createLighthouse() {
        const lighthouseGroup = new THREE.Group();

        const bodyGeometry = new THREE.CylinderGeometry(3, 5, 40, 16);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0x8b9bb4,
            roughness: 0.6,
            metalness: 0.1
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0;
        body.castShadow = true;
        lighthouseGroup.add(body);

        const stripeGeometry = new THREE.CylinderGeometry(3.1, 5.1, 4, 16);
        const stripeMaterial = new THREE.MeshStandardMaterial({
            color: 0xc8d4e8,
            roughness: 0.5,
            metalness: 0.15
        });
        for (let i = 0; i < 4; i++) {
            const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
            stripe.position.y = -15 + i * 10;
            stripe.castShadow = true;
            lighthouseGroup.add(stripe);
        }

        const baseGeometry = new THREE.CylinderGeometry(6, 8, 8, 16);
        const baseMaterial = new THREE.MeshStandardMaterial({
            color: 0x6b7a94,
            roughness: 0.7,
            metalness: 0.1
        });
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.position.y = -24;
        base.castShadow = true;
        lighthouseGroup.add(base);

        const lanternBaseGeometry = new THREE.CylinderGeometry(3.5, 3.5, 6, 16);
        const lanternBaseMaterial = new THREE.MeshStandardMaterial({
            color: 0x5a6a84,
            roughness: 0.6,
            metalness: 0.2
        });
        const lanternBase = new THREE.Mesh(lanternBaseGeometry, lanternBaseMaterial);
        lanternBase.position.y = 23;
        lanternBase.castShadow = true;
        lighthouseGroup.add(lanternBase);

        const lanternGeometry = new THREE.CylinderGeometry(3, 3, 8, 16);
        const lanternMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffdd,
            emissive: 0xffdd88,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.9,
            roughness: 0.3,
            metalness: 0.5
        });
        const lantern = new THREE.Mesh(lanternGeometry, lanternMaterial);
        lantern.position.y = 30;
        lantern.castShadow = true;
        lighthouseGroup.add(lantern);

        const roofGeometry = new THREE.ConeGeometry(4, 5, 16);
        const roofMaterial = new THREE.MeshStandardMaterial({
            color: 0x8b4513,
            roughness: 0.8,
            metalness: 0.1
        });
        const roof = new THREE.Mesh(roofGeometry, roofMaterial);
        roof.position.y = 36.5;
        roof.castShadow = true;
        lighthouseGroup.add(roof);

        const topGeometry = new THREE.SphereGeometry(1, 16, 16);
        const topMaterial = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            emissive: 0xffaa00,
            emissiveIntensity: 0.3,
            roughness: 0.3,
            metalness: 0.8
        });
        const top = new THREE.Mesh(topGeometry, topMaterial);
        top.position.y = 41;
        lighthouseGroup.add(top);

        const beamGeometry = new THREE.ConeGeometry(10, 180, 16, 1, true);
        const beamMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffcc,
            transparent: true,
            opacity: 0.2,
            side: THREE.DoubleSide
        });
        lightBeam = new THREE.Mesh(beamGeometry, beamMaterial);
        lightBeam.rotation.x = -Math.PI / 2;
        lightBeam.position.set(0, 30, 90);
        lighthouseGroup.add(lightBeam);

        const spotLight = new THREE.SpotLight(0xffffaa, 2, 400, Math.PI / 7, 0.4, 1);
        spotLight.position.set(0, 30, 0);
        spotLight.target.position.set(0, 30, 200);
        lighthouseGroup.add(spotLight);
        lighthouseGroup.add(spotLight.target);

        lighthouseGroup.position.set(200, 20, -120);
        lighthouse = lighthouseGroup;
        scene.add(lighthouse);
    }

    function createSailboat() {
        const boatGroup = new THREE.Group();

        const hullShape = new THREE.Shape();
        hullShape.moveTo(-20, 0);
        hullShape.lineTo(-18, -4);
        hullShape.quadraticCurveTo(-16, -8, -10, -9);
        hullShape.lineTo(10, -9);
        hullShape.quadraticCurveTo(16, -8, 18, -4);
        hullShape.lineTo(20, 0);
        hullShape.lineTo(-20, 0);

        const hullExtrudeSettings = {
            depth: 8,
            bevelEnabled: true,
            bevelThickness: 0.5,
            bevelSize: 0.5,
            bevelSegments: 3
        };

        const hullGeometry = new THREE.ExtrudeGeometry(hullShape, hullExtrudeSettings);
        const hullMaterial = new THREE.MeshStandardMaterial({
            color: 0x8898a8,
            roughness: 0.5,
            metalness: 0.1,
            emissive: 0x101828,
            emissiveIntensity: 0.2
        });
        const hull = new THREE.Mesh(hullGeometry, hullMaterial);
        hull.rotation.x = Math.PI / 2;
        hull.position.z = -4;
        hull.castShadow = true;
        boatGroup.add(hull);

        const deckGeometry = new THREE.BoxGeometry(38, 1, 7);
        const deckMaterial = new THREE.MeshStandardMaterial({
            color: 0x6b5535,
            roughness: 0.9,
            metalness: 0.05
        });
        const deck = new THREE.Mesh(deckGeometry, deckMaterial);
        deck.position.y = 0.5;
        deck.castShadow = true;
        boatGroup.add(deck);

        const mastGeometry = new THREE.CylinderGeometry(0.8, 1, 35, 8);
        const mastMaterial = new THREE.MeshStandardMaterial({
            color: 0x5a3a1a,
            roughness: 0.9,
            metalness: 0.05
        });
        const mast = new THREE.Mesh(mastGeometry, mastMaterial);
        mast.position.set(0, 18, 0);
        mast.castShadow = true;
        boatGroup.add(mast);

        const mainsailShape = new THREE.Shape();
        mainsailShape.moveTo(0, 32);
        mainsailShape.quadraticCurveTo(-12, 25, -18, 8);
        mainsailShape.lineTo(0, 1);
        mainsailShape.lineTo(0, 32);

        const mainsailGeometry = new THREE.ShapeGeometry(mainsailShape);
        const mainsailMaterial = new THREE.MeshStandardMaterial({
            color: 0xb8c0cc,
            roughness: 0.7,
            metalness: 0.05,
            side: THREE.DoubleSide,
            emissive: 0x182030,
            emissiveIntensity: 0.15
        });
        const mainsail = new THREE.Mesh(mainsailGeometry, mainsailMaterial);
        mainsail.position.set(0.5, 0, -0.5);
        mainsail.castShadow = true;
        boatGroup.add(mainsail);

        const jibShape = new THREE.Shape();
        jibShape.moveTo(0, 28);
        jibShape.quadraticCurveTo(8, 20, 10, 5);
        jibShape.lineTo(0, 1);
        jibShape.lineTo(0, 28);

        const jibGeometry = new THREE.ShapeGeometry(jibShape);
        const jibMaterial = new THREE.MeshStandardMaterial({
            color: 0xf0f4fa,
            roughness: 0.5,
            metalness: 0.05,
            side: THREE.DoubleSide,
            emissive: 0x404858,
            emissiveIntensity: 0.2
        });
        const jib = new THREE.Mesh(jibGeometry, jibMaterial);
        jib.position.set(0.5, 0, 0.5);
        jib.castShadow = true;
        boatGroup.add(jib);

        const boomGeometry = new THREE.CylinderGeometry(0.3, 0.3, 22, 6);
        const boomMaterial = new THREE.MeshStandardMaterial({
            color: 0x7a5a3a,
            roughness: 0.8,
            metalness: 0.05
        });
        const boom = new THREE.Mesh(boomGeometry, boomMaterial);
        boom.rotation.z = Math.PI / 2;
        boom.position.set(-9, 1, -0.5);
        boom.castShadow = true;
        boatGroup.add(boom);

        const cabinGeometry = new THREE.BoxGeometry(10, 5, 6);
        const cabinMaterial = new THREE.MeshStandardMaterial({
            color: 0xb8c4d4,
            roughness: 0.4,
            metalness: 0.1,
            emissive: 0x202838,
            emissiveIntensity: 0.2
        });
        const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
        cabin.position.set(5, 3.5, 0);
        cabin.castShadow = true;
        boatGroup.add(cabin);

        const windowGeometry = new THREE.PlaneGeometry(2, 1.5);
        const windowMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a5a6a,
            roughness: 0.2,
            metalness: 0.8,
            emissive: 0x203040,
            emissiveIntensity: 0.3
        });
        for (let i = 0; i < 3; i++) {
            const windowLeft = new THREE.Mesh(windowGeometry, windowMaterial);
            windowLeft.position.set(2 + i * 3, 4, 3.01);
            boatGroup.add(windowLeft);

            const windowRight = new THREE.Mesh(windowGeometry, windowMaterial);
            windowRight.position.set(2 + i * 3, 4, -3.01);
            windowRight.rotation.y = Math.PI;
            boatGroup.add(windowRight);
        }

        const flagPoleGeometry = new THREE.CylinderGeometry(0.2, 0.2, 6, 6);
        const flagPoleMaterial = new THREE.MeshStandardMaterial({
            color: 0x6a6a6a,
            roughness: 0.4,
            metalness: 0.5
        });
        const flagPole = new THREE.Mesh(flagPoleGeometry, flagPoleMaterial);
        flagPole.position.set(18, 5, 0);
        flagPole.castShadow = true;
        boatGroup.add(flagPole);

        const flagShape = new THREE.Shape();
        flagShape.moveTo(0, 2.5);
        flagShape.lineTo(3, 2);
        flagShape.lineTo(3, -2);
        flagShape.lineTo(0, -2.5);
        flagShape.lineTo(0, 2.5);

        const flagGeometry = new THREE.ShapeGeometry(flagShape);
        const flagMaterial = new THREE.MeshStandardMaterial({
            color: 0xaa2020,
            roughness: 0.6,
            metalness: 0.1,
            side: THREE.DoubleSide
        });
        const flag = new THREE.Mesh(flagGeometry, flagMaterial);
        flag.position.set(18.1, 7, 0);
        flag.castShadow = true;
        boatGroup.add(flag);

        boatGroup.position.set(-70, 10, 100);
        boatGroup.rotation.y = 0.3;
        boatGroup.scale.set(1.2, 1.2, 1.2);
        sailboat = boatGroup;
        scene.add(sailboat);
    }

    function createMoon() {
        const moonGroup = new THREE.Group();

        const moonGeometry = new THREE.SphereGeometry(15, 32, 32);
        const moonMaterial = new THREE.MeshStandardMaterial({
            color: 0xe8e8e0,
            emissive: 0xccccaa,
            emissiveIntensity: 0.3,
            roughness: 0.9,
            metalness: 0.05
        });
        const moonSphere = new THREE.Mesh(moonGeometry, moonMaterial);
        moonGroup.add(moonSphere);

        const shadowGeometry = new THREE.SphereGeometry(15.1, 32, 32, 0, Math.PI * 1.2);
        const shadowMaterial = new THREE.MeshBasicMaterial({
            color: 0x000008,
            transparent: true,
            opacity: 0.95,
            side: THREE.DoubleSide
        });
        const moonShadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
        moonShadow.rotation.y = Math.PI * 0.6;
        moonGroup.add(moonShadow);

        const moonLight = new THREE.PointLight(0xffffcc, 0.5, 500);
        moonLight.position.set(0, 0, 0);
        moonGroup.add(moonLight);

        moonGroup.position.set(0, 120, -300);
        moon = moonGroup;
        scene.add(moon);
    }

    function createClouds() {
        cloudGroup = new THREE.Group();

        const cloudMaterial = new THREE.MeshBasicMaterial({
            color: 0x1a1a2e,
            transparent: true,
            opacity: 0.95,
            side: THREE.DoubleSide,
            depthWrite: true
        });

        cloudLeft = createCloudHalf(cloudMaterial, true);
        cloudRight = createCloudHalf(cloudMaterial, false);

        cloudLeft.position.x = 0;
        cloudRight.position.x = 0;

        cloudGroup.add(cloudLeft);
        cloudGroup.add(cloudRight);
        cloudGroup.position.set(0, 120, -280);
        cloudGroup.renderOrder = 100;

        clickableObjects.push(cloudLeft, cloudRight);

        scene.add(cloudGroup);
    }

    function createCloudHalf(material, isLeft) {
        const group = new THREE.Group();

        const mainShape = new THREE.Shape();
        if (isLeft) {
            mainShape.moveTo(30, -50);
            mainShape.quadraticCurveTo(-80, -55, -120, -20);
            mainShape.quadraticCurveTo(-140, 35, -100, 70);
            mainShape.quadraticCurveTo(-50, 85, 30, 75);
            mainShape.lineTo(30, -50);
        } else {
            mainShape.moveTo(-30, -50);
            mainShape.quadraticCurveTo(80, -55, 120, -20);
            mainShape.quadraticCurveTo(140, 35, 100, 70);
            mainShape.quadraticCurveTo(50, 85, -30, 75);
            mainShape.lineTo(-30, -50);
        }

        const mainGeometry = new THREE.ShapeGeometry(mainShape);
        const mainCloud = new THREE.Mesh(mainGeometry, material.clone());
        group.add(mainCloud);

        for (let i = 0; i < 12; i++) {
            const puffRadius = 18 + Math.random() * 22;
            const puffGeometry = new THREE.CircleGeometry(puffRadius, 16);
            const puff = new THREE.Mesh(puffGeometry, material.clone());
            if (isLeft) {
                puff.position.set(-100 + i * 12, Math.random() * 70 - 20, 0);
            } else {
                puff.position.set(-40 + i * 12, Math.random() * 70 - 20, 0);
            }
            group.add(puff);
        }

        return group;
    }

    function update(deltaTime, elapsedTime) {
        if (lighthouse) {
            lighthouse.rotation.y = elapsedTime * 0.3;
            if (lightBeam) {
                const rotationAngle = elapsedTime * 0.3;
                lightBeam.rotation.z = -Math.sin(rotationAngle) * 0.25;
            }
        }

        if (sailboat) {
            const bobOffset = Math.sin(elapsedTime * 1.5) * 1.5;
            const rollOffset = Math.sin(elapsedTime * 0.8) * 0.05;
            const pitchOffset = Math.sin(elapsedTime * 1.2) * 0.03;

            sailboat.position.y = 10 + bobOffset;
            sailboat.rotation.z = rollOffset;
            sailboat.rotation.x = pitchOffset;

            sailboat.traverse((child) => {
                if (child.isMesh && child.material && child.material.color) {
                    if (child.material.color.getHex() === 0xd4dde8 || 
                        child.material.color.getHex() === 0xe8edf5) {
                        const wave = Math.sin(elapsedTime * 2 + child.position.x * 0.1) * 0.02;
                        child.position.y += wave;
                    }
                }
            });
        }

        updateClouds(deltaTime);
    }

    function updateClouds(deltaTime) {
        if (cloudState === 'opening') {
            cloudTimer += deltaTime;
            const progress = Math.min(cloudTimer / 1.5, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 3);

            cloudLeft.position.x = 0 - easeProgress * 150;
            cloudRight.position.x = 0 + easeProgress * 150;

            cloudLeft.traverse((child) => {
                if (child.material) {
                    child.material.opacity = 0.95 * (1 - easeProgress * 0.9);
                }
            });
            cloudRight.traverse((child) => {
                if (child.material) {
                    child.material.opacity = 0.95 * (1 - easeProgress * 0.9);
                }
            });

            if (progress >= 1) {
                cloudState = 'open';
                cloudTimer = 0;
            }
        } else if (cloudState === 'open') {
            cloudTimer += deltaTime;
            if (cloudTimer >= 2) {
                cloudState = 'closing';
                cloudTimer = 0;
            }
        } else if (cloudState === 'closing') {
            cloudTimer += deltaTime;
            const progress = Math.min(cloudTimer / 1.5, 1);
            const easeProgress = progress * progress * (3 - 2 * progress);

            cloudLeft.position.x = -150 + easeProgress * 150;
            cloudRight.position.x = 150 - easeProgress * 150;

            cloudLeft.traverse((child) => {
                if (child.material) {
                    child.material.opacity = 0.1 + 0.85 * easeProgress;
                }
            });
            cloudRight.traverse((child) => {
                if (child.material) {
                    child.material.opacity = 0.1 + 0.85 * easeProgress;
                }
            });

            if (progress >= 1) {
                cloudState = 'closed';
                cloudTimer = 0;
            }
        }
    }

    function triggerCloudAnimation() {
        if (cloudState === 'closed') {
            cloudState = 'opening';
            cloudTimer = 0;
            return true;
        }
        return false;
    }

    function getCloudState() {
        return cloudState;
    }

    function getClickableObjects() {
        return clickableObjects;
    }

    return {
        init,
        update,
        triggerCloudAnimation,
        getCloudState,
        getClickableObjects
    };
})();
