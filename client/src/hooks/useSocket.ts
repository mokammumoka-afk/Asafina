import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { supabase } from '../config/supabase';

let socketInstance: Socket | null = null;

export const useSocket = (onEvent?: (event: string, data: any) => void) => {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current || socketInstance) return;
    initialized.current = true;

    const connect = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      socketInstance = io(process.env.REACT_APP_API_URL || 'http://localhost:5000', {
        auth: { token },
        transports: ['websocket'],
      });

      if (onEvent) {
        socketInstance.onAny(onEvent);
      }
    };

    connect();

    return () => {
      socketInstance?.disconnect();
      socketInstance = null;
      initialized.current = false;
    };
  }, [onEvent]);

  return socketInstance;
};

export const getSocket = () => socketInstance;
