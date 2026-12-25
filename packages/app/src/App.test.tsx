import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('asks people to sign in with GitHub', async () => {
    process.env = {
      NODE_ENV: 'test',
      APP_CONFIG: [
        {
          data: {
            app: { title: 'Test' },
            backend: { baseUrl: 'http://localhost:7007' },
          },
          context: 'test',
        },
      ] as any,
    };

    render(App.createRoot());

    expect(await screen.findByText('Sign in using GitHub')).toBeInTheDocument();
  });
});
