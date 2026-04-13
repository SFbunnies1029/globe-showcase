import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { chinaProvincesData, chinaCitiesData, countyData } from '../../data/chinaBoundaries';

const GlobeView = ({ markers, onMarkerClick }) => {
  const containerRef = useRef(null);
  const [error, setError] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [hoveredMarker, setHoveredMarker] = useState(null);
  const [zoomLevel, setZoomLevel] = useState('province');
  const controlsRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight - 200;

    try {
      const scene = new THREE.Scene();
      
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
      camera.position.z = 180;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.domElement.style.cursor = 'grab';
      container.appendChild(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.enablePan = false;
      controls.minDistance = 100;
      controls.maxDistance = 400;
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.3;
      controlsRef.current = controls;

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
      scene.add(ambientLight);

      const sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
      sunLight.position.set(100, 50, 50);
      scene.add(sunLight);

      const earthGroup = new THREE.Group();
      scene.add(earthGroup);

      const textureLoader = new THREE.TextureLoader();
      
      const earthGeometry = new THREE.SphereGeometry(50, 128, 128);
      
      const earthMaterial = new THREE.MeshPhongMaterial({
        map: textureLoader.load('//unpkg.com/three-globe/example/img/earth-blue-marble.jpg'),
        specular: new THREE.Color(0x333333),
        shininess: 10
      });

      const earth = new THREE.Mesh(earthGeometry, earthMaterial);
      earthGroup.add(earth);

      const adminGroup = new THREE.Group();
      scene.add(adminGroup);

      function latLngToVector3(lat, lng, radius) {
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lng + 180) * (Math.PI / 180);
        return new THREE.Vector3(
          -radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.cos(phi),
          radius * Math.sin(phi) * Math.sin(theta)
        );
      }

      function createProvinceLayer() {
        const layer = new THREE.Group();
        layer.name = 'provinceLayer';
        
        const lineMaterial = new THREE.LineBasicMaterial({ 
          color: 0x22d3ee, 
          transparent: true, 
          opacity: 0.9 
        });

        chinaProvincesData.features.forEach(feature => {
          const coords = feature.geometry.coordinates[0];
          const points = coords.map(c => latLngToVector3(c[1], c[0], 50.1));
          points.push(points[0]);
          
          const geometry = new THREE.BufferGeometry().setFromPoints(points);
          const line = new THREE.Line(geometry, lineMaterial);
          layer.add(line);

          const center = feature.properties.center || [116, 38];
          const labelPos = latLngToVector3(center[1], center[0], 52);
          
          const canvas = document.createElement('canvas');
          canvas.width = 128;
          canvas.height = 32;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = 'rgba(34, 211, 238, 0.9)';
          ctx.font = 'bold 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(feature.properties.name.replace(/省|市|自治区|特别行政区/g, ''), 64, 22);
          
          const texture = new THREE.CanvasTexture(canvas);
          const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.95 });
          const sprite = new THREE.Sprite(spriteMaterial);
          sprite.position.copy(labelPos);
          sprite.scale.set(6, 1.5, 1);
          layer.add(sprite);
        });
        
        return layer;
      }

      function createCityLayer() {
        const layer = new THREE.Group();
        layer.name = 'cityLayer';
        layer.visible = false;

        const markerGeo = new THREE.SphereGeometry(0.8, 8, 8);
        const markerMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });

        const lineMat = new THREE.LineBasicMaterial({ 
          color: 0x22d3ee, 
          transparent: true, 
          opacity: 0.5 
        });

        chinaCitiesData.forEach(city => {
          const pos = latLngToVector3(city.lat, city.lng, 51);
          const marker = new THREE.Mesh(markerGeo, markerMat.clone());
          marker.position.copy(pos);
          marker.userData = { type: 'city', name: city.name, province: city.province };
          layer.add(marker);

          const lineGeo = new THREE.BufferGeometry().setFromPoints([
            pos,
            latLngToVector3(city.lat, city.lng, 52)
          ]);
          const line = new THREE.Line(lineGeo, lineMat);
          layer.add(line);
        });
        
        return layer;
      }

      function createCountyLayer() {
        const layer = new THREE.Group();
        layer.name = 'countyLayer';
        layer.visible = false;

        const markerGeo = new THREE.SphereGeometry(0.5, 6, 6);
        const markerMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });

        const lineMat = new THREE.LineBasicMaterial({ 
          color: 0xf472b6, 
          transparent: true, 
          opacity: 0.5 
        });

        countyData.forEach(county => {
          const pos = latLngToVector3(county.lat, county.lng, 51.5);
          const marker = new THREE.Mesh(markerGeo, markerMat.clone());
          marker.position.copy(pos);
          marker.userData = { type: 'county', name: county.name, city: county.city };
          layer.add(marker);

          const lineGeo = new THREE.BufferGeometry().setFromPoints([
            pos,
            latLngToVector3(county.lat, county.lng, 53)
          ]);
          const line = new THREE.Line(lineGeo, lineMat);
          layer.add(line);
        });
        
        return layer;
      }

      const provinceLayer = createProvinceLayer();
      const cityLayer = createCityLayer();
      const countyLayer = createCountyLayer();

      adminGroup.add(provinceLayer);
      adminGroup.add(cityLayer);
      adminGroup.add(countyLayer);

      const markerGroup = new THREE.Group();
      scene.add(markerGroup);

      const markerMeshes = [];
      const raycaster = new THREE.Raycaster();
      const mouse = new THREE.Vector2();

      function createMarkers() {
        markerGroup.clear();
        markerMeshes.length = 0;
        
        markers.forEach((marker) => {
          const position = latLngToVector3(marker.lat, marker.lng, 51.5);
          const isProject = marker.type === 'project';
          const mainColor = isProject ? 0x22d3ee : 0xf472b6;
          const glowColor = isProject ? 0x06b6d4 : 0xec4899;
          
          const markerGroupObj = new THREE.Group();
          markerGroupObj.position.copy(position);
          markerGroupObj.userData = marker;

          const coreGeo = new THREE.SphereGeometry(1.2, 16, 16);
          const coreMat = new THREE.MeshBasicMaterial({ color: mainColor });
          const core = new THREE.Mesh(coreGeo, coreMat);
          markerGroupObj.add(core);

          const glowGeo = new THREE.SphereGeometry(2, 16, 16);
          const glowMat = new THREE.MeshBasicMaterial({ 
            color: glowColor, 
            transparent: true, 
            opacity: 0.3 
          });
          const glow = new THREE.Mesh(glowGeo, glowMat);
          markerGroupObj.add(glow);

          const ringGeo = new THREE.RingGeometry(2.5, 3, 32);
          const ringMat = new THREE.MeshBasicMaterial({ 
            color: mainColor, 
            transparent: true, 
            opacity: 0.4,
            side: THREE.DoubleSide 
          });
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.lookAt(new THREE.Vector3(0, 0, 0));
          markerGroupObj.add(ring);

          const lineGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0, 4, 0)
          ]);
          const lineMat = new THREE.LineBasicMaterial({ 
            color: mainColor, 
            transparent: true, 
            opacity: 0.5 
          });
          const line = new THREE.Line(lineGeo, lineMat);
          markerGroupObj.add(line);

          const topGeo = new THREE.SphereGeometry(0.6, 8, 8);
          const topMat = new THREE.MeshBasicMaterial({ color: mainColor });
          const top = new THREE.Mesh(topGeo, topMat);
          top.position.y = 4;
          markerGroupObj.add(top);

          scene.add(markerGroupObj);
          markerMeshes.push({ group: markerGroupObj, core, glow, ring, top });
        });
      }

      createMarkers();

      function updateLayers(distance) {
        let level = 'province';
        if (distance < 120) level = 'county';
        else if (distance < 180) level = 'city';
        else level = 'province';

        setZoomLevel(level);
        
        provinceLayer.visible = level === 'province';
        cityLayer.visible = level === 'city';
        countyLayer.visible = level === 'county';
      }

      function onMouseMove(event) {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        
        const intersectObjects = [];
        markerMeshes.forEach(m => intersectObjects.push(m.core));
        
        const intersects = raycaster.intersectObjects(intersectObjects);
        
        if (intersects.length > 0) {
          const marker = intersects[0].object.parent.userData;
          setHoveredMarker(marker);
          renderer.domElement.style.cursor = 'pointer';
        } else {
          setHoveredMarker(null);
          renderer.domElement.style.cursor = 'grab';
        }
      }

      function onMouseClick(event) {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        
        const intersectObjects = [];
        markerMeshes.forEach(m => intersectObjects.push(m.core));
        
        const intersects = raycaster.intersectObjects(intersectObjects);

        if (intersects.length > 0 && onMarkerClick) {
          const marker = intersects[0].object.parent.userData;
          onMarkerClick(marker);
        }
      }

      renderer.domElement.addEventListener('mousemove', onMouseMove);
      renderer.domElement.addEventListener('click', onMouseClick);

      function animate() {
        requestAnimationFrame(animate);
        controls.update();
        
        const distance = camera.position.distanceTo(new THREE.Vector3(0, 0, 0));
        updateLayers(distance);
        
        const time = Date.now() * 0.001;
        
        markerMeshes.forEach((m, i) => {
          const pulse = Math.sin(time * 2 + i) * 0.1 + 1;
          m.glow.scale.setScalar(pulse);
          m.ring.rotation.z = time * 0.5;
          m.ring.scale.setScalar(1 + Math.sin(time * 1.5 + i) * 0.1);
          m.top.position.y = 4 + Math.sin(time * 2 + i) * 0.3;
        });
        
        renderer.render(scene, camera);
      }

      animate();
      setLoaded(true);

      const handleResize = () => {
        const newWidth = container.clientWidth;
        const newHeight = container.clientHeight;
        camera.aspect = newWidth / newHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(newWidth, newHeight);
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        renderer.domElement.removeEventListener('mousemove', onMouseMove);
        renderer.domElement.removeEventListener('click', onMouseClick);
        renderer.dispose();
        controls.dispose();
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch (err) {
      setError(err.message);
    }
  }, [markers]);

  if (error) {
    return (
      <div className="w-full flex items-center justify-center" style={{ height: 'calc(100vh - 200px)', backgroundColor: '#000000' }}>
        <div style={{ color: '#ef4444' }}>Error: {error}</div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="w-full relative"
      style={{ height: 'calc(100vh - 200px)', minHeight: '500px', backgroundColor: '#000000' }}
    >
      {!loaded && (
        <div className="w-full h-full flex items-center justify-center">
          <div style={{ color: '#9ca3af' }}>加载中...</div>
        </div>
      )}
      
      {hoveredMarker && (
        <div 
          className="absolute pointer-events-none px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap z-10"
          style={{ 
            backgroundColor: hoveredMarker.type === 'project' ? 'rgba(6, 182, 212, 0.9)' : 'rgba(236, 72, 153, 0.9)',
            color: '#fff',
            left: '50%',
            top: '20px',
            transform: 'translateX(-50%)'
          }}
        >
          <div className="font-bold">{hoveredMarker.name}</div>
          <div className="text-xs opacity-80">{hoveredMarker.date} · {hoveredMarker.type === 'project' ? '项目' : '事件'}</div>
        </div>
      )}

      <div 
        className="absolute top-4 left-4 px-3 py-2 rounded-lg text-sm z-10"
        style={{ backgroundColor: 'rgba(18, 18, 32, 0.8)', color: '#9ca3af', border: '1px solid #2a2a3e' }}
      >
        <div className="flex items-center gap-2">
          <span style={{ color: '#22d3ee' }}>●</span> 
          {zoomLevel === 'province' && '省份边界'}
          {zoomLevel === 'city' && '城市标记'}
          {zoomLevel === 'county' && '区县标记'}
        </div>
        <div className="text-xs mt-1 opacity-70">
          滚轮缩放切换层级
        </div>
      </div>
    </div>
  );
};

export default GlobeView;