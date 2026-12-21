import { HashRouter, Route, Routes } from "react-router-dom";
import { Shell } from "./components/Shell";
import { HomePage } from "./pages/HomePage";
import { CreateGatheringPage } from "./pages/CreateGatheringPage";
import { JoinGatheringPage } from "./pages/JoinGatheringPage";
import { RoomPage } from "./pages/RoomPage";
import { LocalGatheringPage } from "./pages/LocalGatheringPage";
import { HafezPage } from "./pages/HafezPage";
import { TraditionsPage } from "./pages/TraditionsPage";
import { TimeCapsulePage } from "./pages/TimeCapsulePage";
import { AboutPage } from "./pages/AboutPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { StatsPage } from "./pages/StatsPage";

export function App() {
  return (
    <HashRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/create" element={<CreateGatheringPage />} />
          <Route path="/join" element={<JoinGatheringPage />} />
          <Route path="/room/:roomId" element={<RoomPage />} />
          <Route path="/local" element={<LocalGatheringPage />} />
          <Route path="/hafez" element={<HafezPage />} />
          <Route path="/traditions" element={<TraditionsPage />} />
          <Route path="/capsule" element={<TimeCapsulePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Shell>
    </HashRouter>
  );
}
