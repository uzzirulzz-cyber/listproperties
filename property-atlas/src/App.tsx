import { HashRouter, Route, Routes } from 'react-router';
import { EstateProvider } from '@/store/EstateStore';
import { AuthProvider } from '@/context/AuthContext';
import Home from '@/pages/Home';
import Listings from '@/pages/Listings';
import PropertyDetail from '@/pages/PropertyDetail';
import Advisors from '@/pages/Advisors';
import SignIn from '@/pages/SignIn';
import SignUp from '@/pages/SignUp';
import ListProperty from '@/pages/ListProperty';
import MyListings from '@/pages/MyListings';
import MortgageCalculator from '@/pages/MortgageCalculator';
import MarketNews from '@/pages/MarketNews';
import AdminLayout from '@/pages/admin/AdminLayout';
import Dashboard from '@/pages/admin/Dashboard';
import ListingsAdmin from '@/pages/admin/ListingsAdmin';
import LeadsAdmin from '@/pages/admin/LeadsAdmin';
import Analytics from '@/pages/admin/Analytics';

export default function App() {
  return (
    <AuthProvider>
      <EstateProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/listings" element={<Listings />} />
            <Route path="/listing/:id" element={<PropertyDetail />} />
            <Route path="/advisors" element={<Advisors />} />
            <Route path="/mortgage-calculator" element={<MortgageCalculator />} />
            <Route path="/market-news" element={<MarketNews />} />
            <Route path="/list-property" element={<ListProperty />} />
            <Route path="/my-listings" element={<MyListings />} />
            <Route path="/sign-in" element={<SignIn />} />
            <Route path="/sign-up" element={<SignUp />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="listings" element={<ListingsAdmin />} />
              <Route path="leads" element={<LeadsAdmin />} />
              <Route path="analytics" element={<Analytics />} />
            </Route>
            <Route path="*" element={<Home />} />
          </Routes>
        </HashRouter>
      </EstateProvider>
    </AuthProvider>
  );
}
