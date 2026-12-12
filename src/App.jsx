
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import SplashScreen from "./pages/SplashScreen";
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import RoomSelection from "./pages/RoomSelection";
import UploadRoom from "./pages/UploadRoom";
import DesignPreferences from "./pages/DesignPreferences";
import GeneratingDesign from "./pages/GeneratingDesign";
import DesignResults from "./pages/DesignResults";
import DesignDetails from "./pages/DesignDetails";
import SavedDesigns from "./pages/SavedDesigns";
import ProfileSettings from "./pages/ProfileSettings";

import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import ManageStyles from "./admin/ManageStyles";
import ManageRooms from "./admin/ManageRooms";
import ManageUsers from "./admin/ManageUsers";
import Statistics from "./admin/Statistics";
import AdminProfile from "./admin/AdminProfile";

import "./App.css";


function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* =========================================
            USER ROUTES
        ========================================= */}

        <Route
          path="/"
          element={<SplashScreen />}
        />

        <Route
          path="/home"
          element={<Home />}
        />

        <Route
          path="/auth"
          element={<Auth />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/room-selection"
          element={<RoomSelection />}
        />

        <Route
          path="/upload-room"
          element={<UploadRoom />}
        />

        <Route
          path="/design-preferences"
          element={<DesignPreferences />}
        />

        <Route
          path="/generating-design"
          element={<GeneratingDesign />}
        />

        <Route
          path="/design-results"
          element={<DesignResults />}
        />

        <Route
          path="/design-details"
          element={<DesignDetails />}
        />

        <Route
          path="/saved-designs"
          element={<SavedDesigns />}
        />

        <Route
          path="/profile"
          element={<ProfileSettings />}
        />


        {/* =========================================
            ADMIN ROUTES
        ========================================= */}

        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        <Route
          path="/admin/dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="/admin/styles"
          element={<ManageStyles />}
        />

        <Route
          path="/admin/rooms"
          element={<ManageRooms />}
        />

        <Route
          path="/admin/users"
          element={<ManageUsers />}
        />

        <Route
          path="/admin/statistics"
          element={<Statistics />}
        />

        <Route
          path="/admin/profile"
          element={<AdminProfile />}
        />

      </Routes>

    </BrowserRouter>
  );
}


export default App;
