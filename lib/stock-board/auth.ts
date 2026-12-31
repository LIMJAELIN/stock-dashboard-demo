import { DEFAULT_WORKSPACE } from "./constants";
import type { AuthSession, AuthUser } from "@/types/stock-board";

type SignInInput = {
  email: string;
  password: string;
};

const MOCK_USERS: AuthUser[] = [
  {
    email: "admin@example.invalid",
    id: "user-admin",
    name: "관리자",
    role: "admin",
  },
  {
    email: "member@example.invalid",
    id: "user-member",
    name: "멤버",
    role: "member",
  },
  {
    email: "viewer@example.invalid",
    id: "user-viewer",
    name: "읽기전용",
    role: "viewer",
  },
];

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

function createToken(prefix: string) {
  const randomPart = Math.random().toString(36).slice(2);
  return `${prefix}.${Date.now().toString(36)}.${randomPart}`;
}

export function createSession({ email }: SignInInput): AuthSession {
  const normalizedEmail = email.trim().toLowerCase();
  const user = MOCK_USERS.find((candidate) => candidate.email === normalizedEmail);

  if (!user) {
    throw new Error("데모 역할을 선택해 주세요.");
  }

  return {
    accessToken: createToken("access"),
    expiresAt: Date.now() + SESSION_TTL_MS,
    refreshTokenHint: "demo only",
    user: {
      email: user.email,
      id: user.id,
      name: user.name,
      role: user.role,
    },
    workspace: DEFAULT_WORKSPACE,
  };
}

export function isSessionValid(session: AuthSession | null) {
  return Boolean(session && session.expiresAt > Date.now());
}

export function hasWorkspaceAccess(session: AuthSession | null) {
  return Boolean(session && session.workspace.id && ["admin", "member", "viewer"].includes(session.user.role));
}

export function getTeamAccounts() {
  return MOCK_USERS.map(({ email, name, role }) => ({ email, name, role }));
}
