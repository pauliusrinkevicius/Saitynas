export default function LoadingSpinner({ label = 'Kraunama...' }) {
  return <div className="loading-state" role="status"><span className="spinner" /><span>{label}</span></div>
}
