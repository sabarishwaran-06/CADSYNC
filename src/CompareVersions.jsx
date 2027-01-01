
import { useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

function prepareModel(object) {
  object.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDimension = Math.max(size.x, size.y, size.z);

  object.position.sub(center);

  if (maxDimension > 0) {
    object.scale.multiplyScalar(3 / maxDimension);
  }

  object.updateMatrixWorld(true);
  return object;
}

function loadCADFile(file) {
  return new Promise((resolve, reject) => {
    const extension = file.name.split('.').pop().toLowerCase();

    if (!['stl', 'obj', 'glb'].includes(extension)) {
      reject(new Error('Select an STL, OBJ or GLB file.'));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      try {
        if (extension === 'stl') {
          const geometry = new STLLoader().parse(reader.result);
          geometry.computeVertexNormals();

          resolve(prepareModel(new THREE.Mesh(
            geometry,
            new THREE.MeshStandardMaterial({ color: '#38bdf8' })
          )));
        } else if (extension === 'obj') {
          const object = new OBJLoader().parse(reader.result);

          object.traverse((child) => {
            if (child.isMesh) {
              child.material = new THREE.MeshStandardMaterial({
                color: '#38bdf8'
              });
            }
          });

          resolve(prepareModel(object));
        } else {
          new GLTFLoader().parse(
            reader.result,
            '',
            (gltf) => resolve(prepareModel(gltf.scene)),
            reject
          );
        }
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error('Unable to read file.'));

    if (extension === 'obj') {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  });
}

function getModelParts(model) {
  const parts = [];

  model.updateMatrixWorld(true);

  model.traverse((child) => {
    if (!child.isMesh || !child.geometry) return;

    const box = new THREE.Box3().setFromObject(child);
    const size = box.getSize(new THREE.Vector3());

    parts.push({
      name: child.name || `Mesh ${parts.length + 1}`,
      vertices: child.geometry.attributes.position?.count || 0,
      dimensions: [size.x, size.y, size.z]
    });
  });

  return parts;
}

function getModelInfo(model) {
  const parts = getModelParts(model);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());

  return {
    parts,
    partCount: parts.length,
    totalVertices: parts.reduce((sum, part) => sum + part.vertices, 0),
    dimensions: [size.x, size.y, size.z]
  };
}

function isDifferentDesign(oldInfo, newInfo) {
  if (!oldInfo.partCount || !newInfo.partCount) return true;

  const countDifference =
    Math.abs(oldInfo.partCount - newInfo.partCount) /
    Math.max(oldInfo.partCount, newInfo.partCount);

  const vertexRatio =
    Math.max(oldInfo.totalVertices, newInfo.totalVertices) /
    Math.max(1, Math.min(oldInfo.totalVertices, newInfo.totalVertices));

  const oldMax = Math.max(...oldInfo.dimensions, 0.0001);
  const newMax = Math.max(...newInfo.dimensions, 0.0001);

  const oldShape = oldInfo.dimensions.map(value => value / oldMax);
  const newShape = newInfo.dimensions.map(value => value / newMax);

  const shapeDifference = oldShape.some(
    (value, index) => Math.abs(value - newShape[index]) > 0.18
  );

  return countDifference > 0.35 ||
    vertexRatio > 2.5 ||
    shapeDifference;
}

function compareModels(oldModel, newModel) {
  const oldInfo = getModelInfo(oldModel);
  const newInfo = getModelInfo(newModel);

  if (isDifferentDesign(oldInfo, newInfo)) {
    return {
      differentDesign: true,
      added: [],
      removed: [],
      modified: [],
      unchanged: [],
      oldInfo,
      newInfo
    };
  }

  const oldMap = new Map();
  const newMap = new Map();

  oldInfo.parts.forEach((part, index) => {
    oldMap.set(`${part.name}_${index}`, part);
  });

  newInfo.parts.forEach((part, index) => {
    newMap.set(`${part.name}_${index}`, part);
  });

  const added = [];
  const removed = [];
  const modified = [];
  const unchanged = [];

  for (const [key, oldPart] of oldMap) {
    if (!newMap.has(key)) {
      removed.push(oldPart);
      continue;
    }

    const newPart = newMap.get(key);

    const vertexChanged = oldPart.vertices !== newPart.vertices;

    const dimensionChanged = oldPart.dimensions.some(
      (value, index) =>
        Math.abs(value - newPart.dimensions[index]) > 0.01
    );

    if (vertexChanged || dimensionChanged) {
      modified.push({
        name: oldPart.name,
        oldVertices: oldPart.vertices,
        newVertices: newPart.vertices,
        oldDimensions: oldPart.dimensions,
        newDimensions: newPart.dimensions
      });
    } else {
      unchanged.push(oldPart);
    }
  }

  for (const [key, newPart] of newMap) {
    if (!oldMap.has(key)) {
      added.push(newPart);
    }
  }

  return {
    differentDesign: false,
    added,
    removed,
    modified,
    unchanged,
    oldInfo,
    newInfo
  };
}

function ModelPanel({ title, model, fileName, onUpload, color }) {
  return (
    <div className="compare-panel">
      <div className="compare-panel-heading">
        <div>
          <h3>{title}</h3>
          <p>{fileName || 'No model selected'}</p>
        </div>

        <label className="compare-upload">
          Upload
          <input
            type="file"
            accept=".stl,.obj,.glb"
            hidden
            onChange={onUpload}
          />
        </label>
      </div>

      <div className="compare-canvas">
        <Canvas camera={{ position: [5, 4, 6], fov: 45 }}>
          <ambientLight intensity={1.5} />
          <directionalLight position={[5, 8, 5]} intensity={2} />

          <Grid
            position={[0, -1.6, 0]}
            args={[10, 10]}
            cellSize={0.5}
            cellColor="#334155"
            sectionColor="#64748b"
            fadeDistance={15}
            infiniteGrid
          />

          {model ? (
            <primitive object={model} />
          ) : (
            <mesh>
              <boxGeometry args={[2, 2, 2]} />
              <meshStandardMaterial color={color} wireframe />
            </mesh>
          )}

          <OrbitControls makeDefault />
        </Canvas>
      </div>

      <div className="compare-file-status">
        {model ? '✓ Model loaded' : 'Waiting for model upload'}
      </div>
    </div>
  );
}

function formatDimensions(dimensions) {
  if (!dimensions) return 'Not available';

  return dimensions
    .map(value => value.toFixed(3))
    .join(' × ');
}

function DiffGroup({ title, type, items, search, description }) {
  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <details className={`diff-group ${type}`}>
      <summary className="diff-group-summary">
        <div className="diff-group-heading">
          <span className="diff-group-indicator"></span>

          <div>
            <h4>{title}</h4>
            <p>{description}</p>
          </div>
        </div>

        <div className="diff-group-right">
          <span className="diff-group-count">{filteredItems.length}</span>
          <span className="diff-chevron">⌄</span>
        </div>
      </summary>

      <div className="diff-group-content">
        {filteredItems.length === 0 ? (
          <p className="diff-empty">
            {search
              ? 'No matching components found.'
              : 'No components in this category.'}
          </p>
        ) : (
          <div className="diff-component-list">
            {filteredItems.map((part, index) => (
              <div className="diff-component-card" key={`${part.name}-${index}`}>
                <div className="diff-component-number">
                  {String(index + 1).padStart(2, '0')}
                </div>

                <div className="diff-component-info">
                  <strong>{part.name}</strong>

                  {type === 'modified' ? (
                    <div className="diff-component-details">
                      <span>
                        Vertices: {part.oldVertices} → {part.newVertices}
                      </span>
                      <span>
                        Dimensions: {formatDimensions(part.oldDimensions)}
                        {' → '}
                        {formatDimensions(part.newDimensions)}
                      </span>
                    </div>
                  ) : (
                    <div className="diff-component-details">
                      <span>Vertices: {part.vertices}</span>
                      <span>
                        Dimensions: {formatDimensions(part.dimensions)}
                      </span>
                    </div>
                  )}
                </div>

                <span className="diff-component-status">
                  {type === 'added' && 'ADDED'}
                  {type === 'removed' && 'REMOVED'}
                  {type === 'modified' && 'MODIFIED'}
                  {type === 'unchanged' && 'UNCHANGED'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </details>
  );
}

function CompareVersions() {
  const [v1, setV1] = useState(null);
  const [v2, setV2] = useState(null);
  const [name1, setName1] = useState('');
  const [name2, setName2] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const handleUpload = async (event, version) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError('');
    setResult(null);
    setSearch('');

    try {
      const model = await loadCADFile(file);

      if (version === 1) {
        setV1(model);
        setName1(file.name);
      } else {
        setV2(model);
        setName2(file.name);
      }
    } catch (err) {
      setError(err.message || 'Unable to load CAD model.');
    }

    event.target.value = '';
  };

  const runComparison = () => {
    if (!v1 || !v2) {
      setError('Please upload both CAD versions first.');
      return;
    }

    setError('');
    setSearch('');
    setResult(compareModels(v1, v2));
  };

  return (
    <section className="compare-section" id="compare">
      <div className="compare-title">
        <div>
          <h2>Compare CAD Versions</h2>
          <p>Review design changes between two CAD versions.</p>
        </div>

        <span className="compare-badge">V1 vs V2</span>
      </div>

      <div className="compare-grid">
        <ModelPanel
          title="Version 1 – Original"
          model={v1}
          fileName={name1}
          color="#38bdf8"
          onUpload={(event) => handleUpload(event, 1)}
        />

        <ModelPanel
          title="Version 2 – Updated"
          model={v2}
          fileName={name2}
          color="#a78bfa"
          onUpload={(event) => handleUpload(event, 2)}
        />
      </div>

      <button className="primary-btn" onClick={runComparison}>
        Compare Models
      </button>

      {error && <p className="compare-error">{error}</p>}

      {result && (
        <div className="diff-report">
          <div className="diff-report-header">
            <div>
              <span className="diff-report-overline">ANALYSIS RESULTS</span>
              <h3>CAD Difference Report</h3>
              <p>Component-level comparison between the uploaded versions.</p>
            </div>

            <span className="diff-report-version">V1 → V2</span>
          </div>

          {result.differentDesign ? (
            <div className="different-design-warning">
              <h3>Different Designs Detected</h3>

              <p>
                The uploaded models appear to be different designs.
                Added and Removed part counts are not reported because
                these models may not represent two versions of the
                same CAD design.
              </p>

              <div className="diff-stats">
                <div>
                  <strong>{result.oldInfo.partCount}</strong>
                  <span>V1 Meshes</span>
                </div>

                <div>
                  <strong>{result.newInfo.partCount}</strong>
                  <span>V2 Meshes</span>
                </div>

                <div>
                  <strong>{result.oldInfo.totalVertices}</strong>
                  <span>V1 Vertices</span>
                </div>

                <div>
                  <strong>{result.newInfo.totalVertices}</strong>
                  <span>V2 Vertices</span>
                </div>
              </div>

              <p className="diff-note">
                Upload two versions of the same CAD design for a
                meaningful version comparison.
              </p>
            </div>
          ) : (
            <>
              <div className="diff-stats">
                <div className="diff-stat-added">
                  <span>ADDED COMPONENTS</span>
                  <strong>{result.added.length}</strong>
                  <small>New in Version 2</small>
                </div>

                <div className="diff-stat-removed">
                  <span>REMOVED COMPONENTS</span>
                  <strong>{result.removed.length}</strong>
                  <small>Missing in Version 2</small>
                </div>

                <div className="diff-stat-modified">
                  <span>MODIFIED COMPONENTS</span>
                  <strong>{result.modified.length}</strong>
                  <small>Changes detected</small>
                </div>

                <div className="diff-stat-unchanged">
                  <span>UNCHANGED COMPONENTS</span>
                  <strong>{result.unchanged.length}</strong>
                  <small>No detected changes</small>
                </div>
              </div>

              <div className="diff-search-area">
                <div>
                  <h4>Component Details</h4>
                  <p>Search and inspect individual CAD components.</p>
                </div>

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search component name..."
                  aria-label="Search components"
                />
              </div>

              <div className="diff-groups">
                <DiffGroup
                  title="Added Components"
                  type="added"
                  items={result.added}
                  search={search}
                  description="Components introduced in Version 2"
                />

                <DiffGroup
                  title="Removed Components"
                  type="removed"
                  items={result.removed}
                  search={search}
                  description="Components no longer present in Version 2"
                />

                <DiffGroup
                  title="Modified Components"
                  type="modified"
                  items={result.modified}
                  search={search}
                  description="Components with detected geometry changes"
                />

                <DiffGroup
                  title="Unchanged Components"
                  type="unchanged"
                  items={result.unchanged}
                  search={search}
                  description="Components with no detected changes"
                />
              </div>

              <div className="diff-methodology">
                <strong>Comparison methodology</strong>
                <p>
                  Basic comparison using mesh names, vertex counts and
                  bounding-box dimensions. This is not a complete
                  geometric difference detector. Results may be affected
                  by mesh naming and export structure.
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}

export default CompareVersions;
