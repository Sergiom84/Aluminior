/**
 * Correo a quien mantiene la app cada vez que alguien, sea quien sea, contesta
 * a «¿Ha salido bien?». Sin `RESEND_API_KEY` y `AVISOS_EMAIL` no envía nada. Un fallo del
 * correo nunca estropea la respuesta, que ya está guardada.
 */
export interface AvisoRespuesta {
  correcto: boolean
  referencia: string
  usuario: string
  problema: string
  solucion: string
  enlace: string
}

type Entorno = Record<string, string | undefined>

export function correoDeAviso(a: AvisoRespuesta, entorno: Entorno) {
  return {
    from: entorno.AVISOS_FROM || 'Aluminior <onboarding@resend.dev>',
    to: [entorno.AVISOS_EMAIL],
    subject: a.correcto
      ? `Aluminior: el presupuesto ${a.referencia} ha salido bien`
      : `Aluminior: algo ha salido mal en el presupuesto ${a.referencia}`,
    text: [
      `Quién: ${a.usuario}`,
      `Presupuesto: ${a.referencia}`,
      '',
      ...(a.correcto
        ? ['Ha salido bien: Sí']
        : ['Qué ha salido mal:', a.problema, '', 'Cómo sería lo correcto:', a.solucion || '(sin contestar)']),
      '',
      a.enlace,
    ].join('\n'),
  }
}

export async function avisarRespuesta(
  aviso: AvisoRespuesta, entorno: Entorno = process.env, enviar: typeof fetch = fetch,
): Promise<'enviado' | 'sin-configurar'> {
  if (!entorno.RESEND_API_KEY || !entorno.AVISOS_EMAIL) return 'sin-configurar'
  const r = await enviar('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${entorno.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(correoDeAviso(aviso, entorno)),
    signal: AbortSignal.timeout(5000),
  })
  if (!r.ok) throw new Error(`Resend respondió ${r.status}`)
  return 'enviado'
}
