import { useLocation } from 'react-router-dom';
import AppLayout from './layout/AppLayout';
import EmployeesList from './employees/EmployeesList';
import ShiftsList from './shifts/ShiftsList';
import RotaView from './rota/RotaView';

const Dashboard = ({ defaultTab = 'rota' }) => {
  const location = useLocation();

  // Determine active tab from URL
  const getActiveTabFromPath = () => {
    const path = location.pathname;
    if (path === '/rota') return 'rota';
    if (path === '/employees') return 'employees';
    if (path === '/shifts') return 'shifts';
    if (path === '/dashboard') return defaultTab;
    return defaultTab;
  };

  const activeTab = getActiveTabFromPath();

  return (
    <AppLayout activeTabOverride={activeTab}>
      {activeTab === 'rota' && <RotaView />}
      {activeTab === 'employees' && <EmployeesList />}
      {activeTab === 'shifts' && <ShiftsList />}
    </AppLayout>
  );
};

export default Dashboard;
