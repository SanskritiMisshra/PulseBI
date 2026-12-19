import { HashRouter } from "react-router-dom";
import { AppShell } from "@/components/shell/AppShell";
import { AppRoutes } from "@/routes";

export function App() {
  return (
    <HashRouter>
      <AppShell>
        <AppRoutes />
      </AppShell>
    </HashRouter>
  );
}

export default App;
