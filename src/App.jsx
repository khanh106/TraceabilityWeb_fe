import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import FruitManagement from './pages/FruitManagement';
import FarmManagement from './pages/FarmManagement';
import UserManagement from './pages/UserManagement';
import FarmerDashboard from './pages/FarmerDashboard';
import CooperativeDashboard from './pages/CooperativeDashboard';
import EnterpriseDashboard from './pages/EnterpriseDashboard';
import Trace from './pages/Trace';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin/fruits" element={<FruitManagement />} />
        <Route path="/admin/farms" element={<FarmManagement />} />
        <Route path="/admin/accounts" element={<UserManagement />} />
        <Route path="/farmer/dashboard" element={<FarmerDashboard />} />
        <Route path="/cooperative/dashboard" element={<CooperativeDashboard />} />
        <Route path="/enterprise/dashboard" element={<EnterpriseDashboard />} />
        <Route path="/trace/:batchId" element={<Trace />} />
      </Routes>
    </Router>
  );
}

export default App;
