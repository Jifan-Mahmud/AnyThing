'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  return useContext(SocketContext);
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();

  const userId = user?._id || user?.id;

  useEffect(() => {
    if (userId && typeof window !== 'undefined') {
      const isLocal =
        window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const socketUrl = isLocal
        ? 'http://localhost:5000'
        : process.env.NEXT_PUBLIC_SOCKET_URL || 'https://anything-os6i.onrender.com';

      const newSocket = io(socketUrl, {
        query: { userId },
        transports: ['websocket', 'polling'],
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    } else {
      setSocket(null);
    }
  }, [userId]);

  return <SocketContext.Provider value={{ socket }}>{children}</SocketContext.Provider>;
};
