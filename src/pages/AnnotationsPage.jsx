
import Annotations from '../Annotations';

function AnnotationsPage({ onCountChange }) {
  return (
    <div className="annotations-page">
      <h2>Model Annotations</h2>
      <p>Review and manage CAD model comments.</p>

      <Annotations onCountChange={onCountChange} />
    </div>
  );
}

export default AnnotationsPage;
