"use client";

import React from 'react';
import { PrivyProvider } from '@privy-io/react-auth';

// IMPORTANT: Replace this with your own Privy App ID
const PRIVY_APP_ID = "clv612n3007yhasb1f3ff0n7s";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <PrivyProvider
      appId={PRIVY_APP_ID}
      config={{
        loginMethods: ['email', 'wallet', 'google', 'twitter', 'discord'],
        appearance: {
          theme: 'dark',
          accentColor: '#6731DC',
          logo: 'https://via.placeholder.com/150/6731DC/FFFFFF?text=EVM',
        },
        embeddedWallets: {
          createOnLogin: 'users-without-wallets'
        }
      }}
    >
      {children}
    </PrivyProvider>
  );
}
