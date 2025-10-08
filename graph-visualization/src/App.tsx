import { useState } from "react";
// import SolarSystemGraph from "./SolarSystemGraph";
import SolarSystemGraph from "./component/react-force/component";
import SolarSystemVisGraph from "./component/vis-network/component";
import SolarSystemGraphD3 from "./component/d3/component";

function App() {
  const [view, setView] = useState<string>("none");

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      {/* Top buttons */}
      <div
        style={{
          padding: "1rem",
          display: "flex",
          gap: "1rem",
          position: "relative",
          zIndex: "0",
        }}
      >
        <button onClick={() => setView("react_force")}>
          react-force-graph-2d
        </button>
        <button onClick={() => setView("visnetwork")}>visjs/visnetwork</button>
        <button onClick={() => setView("d3")}>d3</button>

        <button onClick={() => setView("none")}>Hide Graph</button>
      </div>

      {/* Content */}
      {/* <div style={{ width: "100vw", height: "1" }}> */}
      <div style={{ width: "100%", height: "calc(100% - 60px)" }}>
        {view === "react_force" && <SolarSystemGraph />}
        {view === "visnetwork" && <SolarSystemVisGraph />}
        {view === "d3" && <SolarSystemGraphD3 />}
      </div>
      {/* <div style={{ width: "100%", height: "calc(100% - 60px)" }}>
      </div> */}
    </div>
  );
}

export default App;
