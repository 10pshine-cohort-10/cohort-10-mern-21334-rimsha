import { Navigate, Route, Routes } from 'react-router-dom';
import AuthForm from './components/AuthForm.jsx';
import Layout from './components/Layout.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthForm key="login" mode="login" />} />
      <Route path="/signup" element={<AuthForm key="signup" mode="signup" />} />
      <Route element={<Layout />}>
        <Route path="/" element={<p>Your notes will appear here.</p>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
