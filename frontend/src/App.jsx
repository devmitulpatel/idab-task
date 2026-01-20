import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { SettingsProvider } from './contexts/SettingsContext';
import Login from './components/auth/Login';
import PrivateRoute from './components/auth/PrivateRoute';
import Dashboard from './components/Dashboard';
import ShiftView from './components/shifts/ShiftView';
import EmployeeView from './components/employees/EmployeeView';
import SettingsPage from './components/settings/SettingsPage';
import ProfilePage from './components/profile/ProfilePage';

function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard defaultTab="rota" />
                </PrivateRoute>
              }
            />
            <Route
              path="/rota"
              element={
                <PrivateRoute>
                  <Dashboard defaultTab="rota" />
                </PrivateRoute>
              }
            />
            <Route
              path="/employees"
              element={
                <PrivateRoute>
                  <Dashboard defaultTab="employees" />
                </PrivateRoute>
              }
            />
            <Route
              path="/shifts"
              element={
                <PrivateRoute>
                  <Dashboard defaultTab="shifts" />
                </PrivateRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <PrivateRoute>
                  <SettingsPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <ProfilePage />
                </PrivateRoute>
              }
            />
            <Route
              path="/shift/:id"
              element={
                <PrivateRoute>
                  <ShiftView />
                </PrivateRoute>
              }
            />
            <Route
              path="/employee/:id"
              element={
                <PrivateRoute>
                  <EmployeeView />
                </PrivateRoute>
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </SettingsProvider>
    </AuthProvider>
  );
}

export default App;
