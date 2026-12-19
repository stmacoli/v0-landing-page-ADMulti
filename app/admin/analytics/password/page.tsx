import type { Metadata } from "next"
import { notFound } from "next/navigation"
export const dynamic = "force-dynamic"
export const metadata: Metadata = {title:"Alterar senha | ADMulti Analytics",robots:{index:false,follow:false,noarchive:true}}
export default async function PasswordPage({searchParams}:{searchParams:Promise<{status?:string}>}) {
  if(process.env.ADMULTI_ANALYTICS_ENVIRONMENT==="production") notFound()
  const {status}=await searchParams
  const field="mt-1 w-full rounded-xl border bg-background px-3 py-3"
  return <main className="min-h-screen grid place-items-center bg-muted/50 px-4 py-10"><section className="w-full max-w-md space-y-5 rounded-2xl border bg-card p-7">
    <h1 className="font-heading text-2xl font-bold"><span className="text-brand">ADM</span>ulti Analytics</h1>
    <h2 className="text-xl font-semibold">Alterar senha</h2>
    {status==="ok" ? <><p role="status">Senha atualizada. As sessões anteriores foram encerradas. Avise o responsável pela integração para liberar o painel oficial.</p><a className="text-brand underline" href="/admin/analytics">Voltar ao login</a></> :
    <form method="post" action="/admin/analytics/password/update" className="space-y-4">
      <p className="text-sm text-muted-foreground">Use a senha atual para confirmar sua identidade e crie uma nova senha exclusiva, com pelo menos 14 caracteres.</p>
      {status && <p role="alert" className="text-sm text-destructive">{status==="invalid"?"Confira as senhas: a nova deve ter pelo menos 14 caracteres, ser diferente da atual e coincidir com a confirmação.":status==="credentials"?"Não foi possível validar sua conta e senha atuais.":"Não foi possível concluir a alteração. Confira a conta ou tente novamente."}</p>}
      <label className="block text-sm font-medium">E-mail<input className={field} name="email" type="email" autoComplete="username" maxLength={254} required/></label>
      <label className="block text-sm font-medium">Senha atual<input className={field} name="current" type="password" autoComplete="current-password" maxLength={256} required/></label>
      <label className="block text-sm font-medium">Nova senha<input className={field} name="next" type="password" autoComplete="new-password" minLength={14} maxLength={72} required/></label>
      <label className="block text-sm font-medium">Confirmar nova senha<input className={field} name="confirm" type="password" autoComplete="new-password" minLength={14} maxLength={72} required/></label>
      <button type="submit" className="w-full rounded-xl bg-primary p-3 font-semibold text-primary-foreground">Alterar senha com segurança</button>
    </form>}
  </section></main>
}
