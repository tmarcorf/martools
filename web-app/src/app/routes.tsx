import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '../shared/components/layout/AppLayout';
import { CpfCnpjPage } from '../features/cpf-cnpj/pages/CpfCnpjPage';
import { CpfCnpjValidatorPage } from '../features/cpf-cnpj/pages/CpfCnpjValidatorPage';
import { PomodoroPage } from '../features/pomodoro/pages/PomodoroPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <CpfCnpjPage /> },
      { path: 'validador', element: <CpfCnpjValidatorPage /> },
      { path: 'pomodoro', element: <PomodoroPage /> },
    ],
  },
]);
