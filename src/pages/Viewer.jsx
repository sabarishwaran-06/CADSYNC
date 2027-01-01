
import CADViewer from '../CADViewer';

function Viewer({ onModelLoad }) {
  return (
    <div className="viewer-page">
      <h2>3D CAD Viewer</h2>

      <p>
        Upload, inspect and explore your 3D CAD models.
      </p>

      <CADViewer onModelLoad={onModelLoad} />
    </div>
  );
}

export default Viewer;
