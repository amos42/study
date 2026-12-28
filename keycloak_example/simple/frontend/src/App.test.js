import { render, screen } from '@testing-library/react';
import App from './App';
import { useKeycloak } from '@react-keycloak/web';

jest.mock('@react-keycloak/web', () => ({
  useKeycloak: jest.fn(),
}));

describe('App Component', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('초기화 중일 때 로딩 메시지를 표시한다', () => {
    useKeycloak.mockReturnValue({
      keycloak: null,
      initialized: false,
    });

    render(<App />);
    expect(screen.getByText('Keycloak 초기화 중...')).toBeInTheDocument();
  });

  test('인증되지 않은 상태일 때 로그인 안내 및 버튼을 표시한다', () => {
    useKeycloak.mockReturnValue({
      keycloak: {
        authenticated: false,
        login: jest.fn(),
      },
      initialized: true,
    });

    render(<App />);
    expect(screen.getByText('인증되지 않음')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '로그인' })).toBeInTheDocument();
  });

  test('인증된 상태일 때 사용자 정보 및 로그아웃 버튼을 표시한다', () => {
    useKeycloak.mockReturnValue({
      keycloak: {
        authenticated: true,
        token: 'mock.access.token',
        subject: 'user-uuid-1234',
        realm: 'master',
        clientId: 'test-fe',
        realmAccess: { roles: ['user', 'admin'] },
        idTokenParsed: { name: '홍길동', preferred_username: 'hong' },
        updateToken: jest.fn().mockResolvedValue(true),
        logout: jest.fn(),
      },
      initialized: true,
    });

    render(<App />);
    expect(screen.getByText(/Keycloak & Backend API 연동 예제/i)).toBeInTheDocument();
    expect(screen.getByText(/User Info/i)).toBeInTheDocument();
    expect(screen.getByText(/name: 홍길동/i)).toBeInTheDocument();
    expect(screen.getByText(/id: user-uuid-1234/i)).toBeInTheDocument();
    expect(screen.getByText(/roles: user, admin/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '로그아웃' })).toBeInTheDocument();
  });
});
