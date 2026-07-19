import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import FruitManagement from './pages/FruitManagement';
import FarmManagement from './pages/FarmManagement';
import UserManagement from './pages/UserManagement';
import PendingApprovals from './pages/PendingApprovals';
import FarmerDashboard from './pages/FarmerDashboard';
import CooperativeDashboard from './pages/CooperativeDashboard';
import CooperativeApprovals from './pages/CooperativeApprovals';
import EnterpriseDashboard from './pages/EnterpriseDashboard';
import Trace from './pages/Trace';
import FarmerFarms from './pages/FarmerFarms';
import FarmerEnterprises from './pages/FarmerEnterprises';
import EnterpriseFarmerLinks from './pages/EnterpriseFarmerLinks';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin/fruits" element={<FruitManagement />} />
        <Route path="/admin/farms" element={<FarmManagement />} />
        <Route path="/admin/accounts" element={<UserManagement />} />
        <Route path="/admin/approvals" element={<PendingApprovals />} />
        <Route path="/farmer/dashboard" element={<FarmerDashboard />} />
        <Route path="/farmer/farms" element={<FarmerFarms />} />
        <Route path="/farmer/enterprises" element={<FarmerEnterprises />} />
        <Route path="/cooperative/dashboard" element={<CooperativeDashboard />} />
        <Route path="/cooperative/approvals" element={<CooperativeApprovals />} />
        <Route path="/enterprise/dashboard" element={<EnterpriseDashboard />} />
        <Route path="/enterprise/farmer-links" element={<EnterpriseFarmerLinks />} />
        <Route path="/trace/:batchId" element={<Trace />} />
      </Routes>
    </Router>
  );
}

export default App;
