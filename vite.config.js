import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: '/valley-peoples-bank/',
  build: {
    rollupOptions: {
      input: {
        home: resolve(__dirname, 'index.html'),
        login: resolve(__dirname, 'login.html'),
        verify: resolve(__dirname, 'verify.html'),
        dashboard: resolve(__dirname, 'dashboard.html'),
        account: resolve(__dirname, 'account.html'),
        cards: resolve(__dirname, 'cards.html'),
        transactions: resolve(__dirname, 'transactions.html'),
        sendMoney: resolve(__dirname, 'Send-money.html'),
        withdraw: resolve(__dirname, 'withdraw.html'),
        support: resolve(__dirname, 'support.html'),
        createAccount: resolve(__dirname, 'create-account.html'),
        changePassword: resolve(__dirname, 'change-password.html')
      }
    }
  }
});
