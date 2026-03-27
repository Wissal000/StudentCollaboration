import { BrowserRouter, Routes, Route } from "react-router-dom";
import {Toaster} from 'sonner'
import Auth from "./pages/auth.jsx";
import Dashboard from "./pages/student/Dashboard.jsx";


function App() {
  return (
    <div>
      <Toaster richColors position="top-right" />
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
