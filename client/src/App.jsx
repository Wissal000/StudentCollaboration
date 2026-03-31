import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import Auth from "./pages/auth.jsx";
import Dashboard from "./pages/student/Dashboard.jsx";
import GroupDetails from "./component/student/groupDetails.jsx";

function App() {
  return (
    <div>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: "12px",
            padding: "12px 16px",
            fontSize: "14px",
          },
        }}
      />

      <BrowserRouter>
        <Routes>
          {/* ✅ Default route */}
          <Route path="/" element={<Navigate to="/auth" />} />

          {/* Your routes */}
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/groups/:id" element={<GroupDetails />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
