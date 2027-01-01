
import { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import * as THREE from 'three';

import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

function SampleModel() {
  return (
    <group>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[2, 1, 1.5]} />
        <meshStandardMaterial color="#269bd8" />
      </mesh>

      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.5, 32]} />
        <meshStandardMaterial color="#aab8c8" />
      </mesh>

      <mesh position={[-1.1, -0.2, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.4, 32]} />
        <meshStandardMaterial color="#64748b" />
      </mesh>

      <mesh position={[1.1, -0.2, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.4, 32]} />
        <meshStandardMaterial color="#64748b" />
      </mesh>
    </group>
  );
}

function CADViewer({ onModelLoad }) {
  const [model, setModel] = useState(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (model) {
        model.traverse((child) => {
          if (child.isMesh) {
            child.geometry?.dispose();

            if (Array.isArray(child.material)) {
              child.material.forEach(material => material.dispose());
            } else {
              child.material?.dispose();
            }
          }
        });
      }
    };
  }, [model]);

  const centerAndScale = (object) => {
    const box = new THREE.Box3().setFromObject(object);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    const maxDimension = Math.max(size.x, size.y, size.z);

    object.position.sub(center);

    if (maxDimension > 0) {
      const scale = 3 / maxDimension;
      object.scale.multiplyScalar(scale);
    }

    return object;
  };

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const extension = file.name.split('.').pop().toLowerCase();

    if (!['stl', 'obj', 'glb'].includes(extension)) {
      setError('Please upload an STL, OBJ or GLB file.');
      event.target.value = '';
      return;
    }

    setLoading(true);
    setError('');

    const reader = new FileReader();

    reader.onload = () => {
      try {
        let loadedModel;

        if (extension === 'stl') {
          const loader = new STLLoader();
          const geometry = loader.parse(reader.result);

          geometry.computeVertexNormals();

          const material = new THREE.MeshStandardMaterial({
            color: '#38a9e8',
            metalness: 0.35,
            roughness: 0.45
          });

          loadedModel = new THREE.Mesh(geometry, material);
          loadedModel = centerAndScale(loadedModel);

          setModel(loadedModel);
          setFileName(file.name);

          onModelLoad?.(loadedModel, file.name);
          setLoading(false);
        }

        else if (extension === 'obj') {
          const loader = new OBJLoader();

          loadedModel = loader.parse(reader.result);

          loadedModel.traverse((child) => {
            if (child.isMesh) {
              child.material = new THREE.MeshStandardMaterial({
                color: '#38a9e8',
                metalness: 0.25,
                roughness: 0.5
              });
            }
          });

          loadedModel = centerAndScale(loadedModel);

          setModel(loadedModel);
          setFileName(file.name);

          onModelLoad?.(loadedModel, file.name);
          setLoading(false);
        }

        else if (extension === 'glb') {
          const loader = new GLTFLoader();

          loader.parse(
            reader.result,
            '',
            (gltf) => {
              loadedModel = centerAndScale(gltf.scene);

              setModel(loadedModel);
              setFileName(file.name);

              onModelLoad?.(loadedModel, file.name);
              setLoading(false);
            },
            (err) => {
              console.error(err);
              setError('Unable to load this GLB file.');
              setLoading(false);
            }
          );
        }

      } catch (err) {
        console.error(err);
        setError('Unable to load the selected CAD file.');
        setLoading(false);
      }
    };

    reader.onerror = () => {
      setError('Unable to read the selected file.');
      setLoading(false);
    };

    if (extension === 'obj') {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }

    event.target.value = '';
  };

  return (
    <section className="cad-viewer-section" id="viewer">

      <div className="viewer-heading">
        <div>
          <h2>3D CAD Viewer</h2>
          <p>View and explore your 3D CAD models</p>
        </div>

        <label className="upload-btn">
          + Upload CAD File

          <input
            type="file"
            accept=".stl,.obj,.glb"
            onChange={handleFileUpload}
            hidden
          />
        </label>
      </div>

      <div className="viewer-container">

        <Canvas camera={{ position: [5, 4, 6], fov: 45 }}>
          <ambientLight intensity={1.5} />

          <directionalLight
            position={[5, 8, 5]}
            intensity={2}
          />

          <directionalLight
            position={[-5, 3, -5]}
            intensity={1}
          />

          <Grid
            position={[0, -1.6, 0]}
            args={[12, 12]}
            cellSize={0.5}
            cellThickness={0.5}
            cellColor="#334155"
            sectionSize={2}
            sectionColor="#64748b"
            fadeDistance={20}
            infiniteGrid
          />

          {model ? (
            <primitive object={model} />
          ) : (
            <SampleModel />
          )}

          <OrbitControls makeDefault />
        </Canvas>

        <div className="viewer-status">
          <span className="status-dot"></span>
          {model ? 'Uploaded Model' : 'Sample Model'}
        </div>

      </div>

      {loading && (
        <p className="viewer-message">
          Loading CAD model...
        </p>
      )}

      {fileName && !error && !loading && (
        <p className="viewer-message">
          Selected file: {fileName}
        </p>
      )}

      {error && (
        <p className="viewer-error">{error}</p>
      )}

      <p className="viewer-help">
        Supported formats: STL, OBJ and GLB.
        Use your mouse to rotate, zoom and move the model.
      </p>

    </section>
  );
}

export default CADViewer;
