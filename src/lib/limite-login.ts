const JANELA_MS = 15 * 60 * 1000; // 15 minutos
const MAXIMO_FALHAS = 5;

type Registro = { falhas: number; inicio: number; bloqueadoAte?: number };

const registros = new Map<string, Registro>();

// O endereço de quem fez a requisição.
// Na VPS, todo acesso passa pela Cloudflare, que informa o IP real no cabeçalho cf-connecting-ip.
export function ipDaRequisicao(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "desconhecido"
  );
}

// Quantos segundos faltam para o bloqueio acabar (0 = pode tentar)
export function segundosDeBloqueio(ip: string): number {
  const registro = registros.get(ip);
  if (!registro) return 0;

  const agora = Date.now();
  if (registro.bloqueadoAte) {
    if (registro.bloqueadoAte > agora) {
      return Math.ceil((registro.bloqueadoAte - agora) / 1000);
    }
    registros.delete(ip); // o bloqueio acabou: começa do zero
  }
  return 0;
}

export function registrarFalha(ip: string): void {
  const agora = Date.now();
  let registro = registros.get(ip);

  // Primeira falha, ou a anterior foi há mais de 15 minutos: começa a contar de novo
  if (!registro || agora - registro.inicio > JANELA_MS) {
    registro = { falhas: 0, inicio: agora };
  }

  registro.falhas++;
  if (registro.falhas >= MAXIMO_FALHAS) {
    registro.bloqueadoAte = agora + JANELA_MS;
  }
  registros.set(ip, registro);

  limparAntigos(agora);
}

export function limparTentativas(ip: string): void {
  registros.delete(ip);
}

// Evita que a lista cresça para sempre, caso muitos endereços diferentes tentem
function limparAntigos(agora: number): void {
  if (registros.size < 1000) return;
  for (const [ip, registro] of registros) {
    const expirou = registro.bloqueadoAte
      ? registro.bloqueadoAte <= agora
      : agora - registro.inicio > JANELA_MS;
    if (expirou) registros.delete(ip);
  }
}