'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import { SocketProvider } from '../../context/SocketContext';
import { CallProvider } from '../../context/CallContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const CallOverlay = dynamic(() => import('../messages/CallOverlay'), {
  ssr: false,
});

function AuthenticatedCallOverlay() {
  const { user } = useAuth();
  if (!user) return null;
  return <CallOverlay />;
}

export default function ClientProviders({ children }) {
  return (
    <AuthProvider>
      <SocketProvider>
        <CallProvider>
          {children}
          <AuthenticatedCallOverlay />
          <ToastContainer theme="dark" position="bottom-right" />
        </CallProvider>
      </SocketProvider>
    </AuthProvider>
  );
}
