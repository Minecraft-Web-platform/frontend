import { PropagateLoader } from "react-spinners";

export function FullscreenLoader() {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        width: "100vw",
        backgroundColor: "#1f2937",
      }}
    >
      <PropagateLoader color="#60a5fa" />
    </div>
  );
}
