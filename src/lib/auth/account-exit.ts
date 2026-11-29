/** Encerra a sessão local antes de voltar ao login. */
export async function exitAccount({
  logout,
  navigate,
}: {
  logout: () => Promise<void>;
  navigate: () => void;
}): Promise<void> {
  await logout();
  navigate();
}
