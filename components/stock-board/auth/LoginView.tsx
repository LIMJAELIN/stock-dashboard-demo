'use client';

import { getTeamAccounts } from '@/lib/stock-board/auth';
import styles from '../stock-board.module.css';

type Props = {error: string; onSignIn: (input: { email: string; password: string }) => void};

export function LoginView({error, onSignIn}: Props) {
  return <main className={styles.loginShell}>
    <section className={styles.loginCard}>
      <div className={styles.loginCopy}>
        <h1>Stock Board</h1>
        <p>가상 데이터로 동작하는 로컬 데모입니다. 실제 계정이 필요하지 않습니다.</p>
        <p>메모와 설정은 이 브라우저 안에만 저장됩니다.</p>
      </div>
      <div className={styles.authPanel}>
        <h2>체험할 역할 선택</h2>
        {getTeamAccounts().map(({email, name}) =>
          <button key={email} type="button" style={{padding:14,margin:6,borderRadius:8,border:'1px solid #a6b8c9',cursor:'pointer'}}
            onClick={() => onSignIn({email, password: ''})}>{name}</button>)}
        {error && <p role="alert">{error}</p>}
      </div>
    </section>
  </main>;
}
