// Root component — routes

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Builder from './pages/Builder';
import Budget from './pages/Budget';
import PlaceholderPage from './pages/PlaceholderPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/builder" replace />} />
        <Route path="/builder" element={<Builder />} />
        <Route path="/budget/:tripId" element={<Budget />} />
        
        {/* Placeholder Routes */}
        <Route path="/budget" element={
          <PlaceholderPage 
            title="Budget Dashboard" 
            description="Select a trip in the Builder to view detailed financial analytics and cost breakdowns." 
            icon="payments" 
            activePage="Budget"
          />
        } />
        <Route path="/analytics" element={
          <PlaceholderPage 
            title="Advanced Analytics" 
            description="Gain deep insights into your corporate travel spend, emissions tracking, and policy compliance. Coming in Traveloop v2.0." 
            icon="analytics" 
            activePage="Analytics"
          />
        } />
        <Route path="/logistics" element={
          <PlaceholderPage 
            title="Enterprise Logistics" 
            description="Manage vendor relationships, fleet coordination, and on-the-ground support operations. Coming in Traveloop v2.0." 
            icon="inventory_2" 
            activePage="Logistics"
          />
        } />
        <Route path="/achievements" element={
          <PlaceholderPage 
            title="Team Achievements" 
            description="Track your organization's eco-savings, optimized routing milestones, and budget efficiency badges." 
            icon="workspace_premium" 
            activePage="Achievements"
          />
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
