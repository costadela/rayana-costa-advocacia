// Usada pelo Coolify para saber se o app está no ar.
// Responde só "ok", sem consultar o banco e sem informações internas.
export function GET() {
  return Response.json({ status: "ok" });
}