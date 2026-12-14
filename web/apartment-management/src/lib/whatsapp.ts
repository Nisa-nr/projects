// tarayıcı popup engellemesin diye sekmeyi tıklar tıklamaz boş açıyoruz,
// işlem bitince whatsapp linkine yönlendiriyoruz
export function whatsappSekmesi() {
  let w: Window | null = null;
  try { w = window.open('about:blank', '_blank'); } catch { /* popup engellendi */ }
  return {
    git: (adres: string | null) => {
      if (w && adres) { try { w.opener = null; w.location.href = adres; return true; } catch { /* olmazsa ekrandaki buton kullanılır */ } }
      if (w) w.close();
      return false;
    },
    kapat: () => { if (w) w.close(); },
  };
}
