interface StaticModelFallbackProps {
  loading?: boolean;
}

export default function StaticModelFallback({ loading = false }: StaticModelFallbackProps) {
  return (
    <div
      className="static-fallback"
      role={loading ? "status" : "img"}
      aria-label={loading ? "Loading vehicle model" : "Vehicle model preview unavailable"}
    >
      <div className="fallback-ring" aria-hidden="true" />
      <div className="fallback-copy">
        <span className="fallback-kicker">{loading ? "PREPARING SCENE" : "MODEL SLOT READY"}</span>
        <strong>{loading ? "LOADING" : "ADD YOUR 3D MODEL"}</strong>
        <span>{loading ? "Your vehicle scene is being prepared." : "Place your GLB or GLTF asset in its configured location."}</span>
      </div>
    </div>
  );
}
