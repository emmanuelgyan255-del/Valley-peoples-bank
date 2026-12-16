import { defineConfig } from 'vite';

export default defineConfig({
  base: '/Valley-peoples-bank/',

  build: {
    rollupOptions: {
      input: {
        home: 'index.html',
        login: 'login.html',
        verify: 'verify.html',
        dashboard: 'dashboard.html',
        sendMoney: 'Send-money.html',
        withdraw: 'withdraw.html',
        support: 'support.html',
        createAccount: 'create-account.html',
        changePassword: 'change-password.html',
        account: 'account.html',
        transactions: 'transactions.html',
        cards: 'cards.html',
        admin: 'admin.html'
      }
    }
  }
});