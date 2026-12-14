'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { budgets, services, selectedDetails, validateDraft, type QuoteDraft, type ServiceId } from '@/lib/quote-draft'

function Field({ name, label, type = 'text', required = false, maxLength = 180, placeholder, autoComplete }: {
  name: string; label: string; type?: string; required?: boolean; maxLength?: number; placeholder?: string; autoComplete?: string
}) {
  return <label className="quote-field" htmlFor={name}><span>{label}{required ? ' *' : ''}</span><input id={name} name={name} type={type} required={required} maxLength={maxLength} placeholder={placeholder} autoComplete={autoComplete} /></label>
}
function SelectField({ name, label, options }: { name: string; label: string; options: readonly string[] }) {
  return <label className="quote-field" htmlFor={name}><span>{label}</span><select id={name} name={name} defaultValue=""><option value="">Selecione (opcional)</option>{options.map(option => <option key={option}>{option}</option>)}</select></label>
}
export default function QuoteForm({ canSubmit }: { canSubmit: boolean }) {
  const [ready, setReady] = useState(false)
  useEffect(() => { setReady(true) }, [])
  const [selected, setSelected] = useState<ServiceId[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [draft, setDraft] = useState<QuoteDraft | null>(null)
  const [requestId, setRequestId] = useState('')
  const [trap, setTrap] = useState('')
  const [sending, setSending] = useState(false)
  const [submission, setSubmission] = useState<{ protocol?: string; error?: string } | null>(null)
  const sendingRef = useRef(false)
  const resultRef = useRef<HTMLDivElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  function toggle(id: ServiceId) {
    setSelected(previous => previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id])
    setDraft(null)
    setErrors([])
  }
  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const read = (key: string) => String(data.get(key) ?? '').trim()
    const next: QuoteDraft = {
      company: read('company'), contact: read('contact'), email: read('email'), whatsapp: read('whatsapp'),
      services: selected, details: read('details'), budget: read('budget') || 'Não definido', deadline: read('deadline'),
      privacyAcknowledged: data.get('privacy') === 'on',
      nfcQuantity: read('nfcQuantity'), nfcFormat: read('nfcFormat'), nfcPurpose: read('nfcPurpose'),
      websiteType: read('websiteType'), websiteExisting: read('websiteExisting'), emailAccounts: read('emailAccounts'),
      workflow: read('workflow'), digitalGoal: read('digitalGoal'), dataSource: read('dataSource'),
    }
    const issues = validateDraft(next)
    setErrors(issues)
    setDraft(issues.length ? null : next)
    setRequestId(issues.length ? '' : crypto.randomUUID())
    setTrap(read('websiteTrap'))
    setSubmission(null)
    requestAnimationFrame(() => (issues.length ? errorRef : resultRef).current?.focus())
  }
  async function send() {
    if (!canSubmit || !draft || !requestId || sendingRef.current || submission?.protocol) return
    sendingRef.current = true
    setSending(true)
    setSubmission(null)
    try {
      const response = await fetch('/api/orcamentos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requestId, draft, websiteTrap: trap }) })
      const result = await response.json()
      if (!response.ok || typeof result.protocol !== 'string') throw new Error(response.status === 429 ? 'Muitas tentativas. Aguarde antes de reenviar.' : 'Não foi possível confirmar o envio. Tente novamente sem alterar os dados.')
      setSubmission({ protocol: result.protocol })
      formRef.current?.reset()
      setDraft(null)
      setSelected([])
      setRequestId('')
    } catch (error) { setSubmission({ error: error instanceof Error ? error.message : 'Envio não confirmado. Tente novamente.' }) }
    finally { sendingRef.current = false; setSending(false) }
  }
  function reset() {
    formRef.current?.reset()
    setSelected([])
    setDraft(null)
    setRequestId('')
    setSubmission(null)
    setErrors([])
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('input')?.focus())
  }
  const has = (id: ServiceId) => selected.includes(id)
  return <div className="quote-layout">
    <form ref={formRef} className="quote-form" onSubmit={review} onChange={() => { setDraft(null); setErrors([]); setSubmission(null); setRequestId('') }}>
      <fieldset disabled={!ready || sending} className="quote-form-fields" aria-label="Formulário de orçamento">
      <noscript><p>Ative o JavaScript para utilizar esta prévia. Nenhum dado será enviado.</p></noscript>
      <div className="quote-block">
        <p className="eyebrow">01 / SOLUÇÕES</p>
        <fieldset><legend>O que sua empresa precisa? *</legend><p>Escolha uma ou mais soluções. Vamos adaptar as perguntas ao seu interesse.</p>
          <div className="quote-options">{services.map(service => <label key={service.id} className={'quote-option' + (has(service.id) ? ' selected' : '')}>
            <input type="checkbox" checked={has(service.id)} onChange={() => toggle(service.id)} />
            <span><strong>{service.label}</strong><small>{service.description}</small></span>
          </label>)}</div>
        </fieldset>
      </div>
      <div className="quote-block">
        <p className="eyebrow">02 / SEU NEGÓCIO</p>
        <h2>Dados para contato</h2><p>Informe pelo menos um canal de contato. Campos com * são obrigatórios.</p>
        <div className="quote-grid">
          <Field name="company" label="Empresa (opcional)" autoComplete="organization" />
          <Field name="contact" label="Responsável" required autoComplete="name" />
          <div hidden aria-hidden="true"><label htmlFor="websiteTrap">Não preencher</label><input id="websiteTrap" name="websiteTrap" tabIndex={-1} autoComplete="off" /></div>
          <Field name="email" label="E-mail" type="email" autoComplete="email" maxLength={254} />
          <Field name="whatsapp" label="WhatsApp com DDD" type="tel" autoComplete="tel" maxLength={30} />
        </div>
      </div>
      <div className="quote-block">
        <p className="eyebrow">03 / NECESSIDADES</p><h2>Conte um pouco sobre o projeto</h2>
        {has('nfc') && <fieldset className="quote-conditional"><legend>Produtos NFC</legend><div className="quote-grid">
          <label className="quote-field" htmlFor="nfcQuantity"><span>Quantidade estimada *</span><input id="nfcQuantity" name="nfcQuantity" type="number" min="1" max="100000" step="1" required /></label>
          <SelectField name="nfcFormat" label="Formato" options={['Cartão', 'Chaveiro', 'Plaqueta de balcão', 'Ainda não definido']} />
          <SelectField name="nfcPurpose" label="Finalidade" options={['Avaliações Google', 'WhatsApp / contato', 'Site / portfólio', 'Agendamento', 'Outra finalidade']} />
        </div></fieldset>}
        {has('site') && <fieldset className="quote-conditional"><legend>Site ou landing page</legend><div className="quote-grid">
          <SelectField name="websiteType" label="Tipo de site" options={['Landing page', 'Site institucional', 'Reformulação de site', 'Ainda não definido']} />
          <Field name="websiteExisting" label="Endereço atual (se existir)" maxLength={250} placeholder="www.exemplo.com.br" />
        </div></fieldset>}
        {has('email') && <Field name="emailAccounts" label="Quantidade estimada de contas de e-mail" maxLength={30} />}
        {(has('automation') || has('systems')) && <Field name="workflow" label="Qual processo ou sistema precisa melhorar?" maxLength={400} />}
        {has('google') && <Field name="digitalGoal" label="Qual objetivo com as ferramentas Google?" maxLength={400} />}
        {has('data') && <Field name="dataSource" label="Onde estão seus dados hoje?" maxLength={400} />}
        <label className="quote-field" htmlFor="details"><span>Descreva sua necessidade *</span><textarea id="details" name="details" required rows={5} maxLength={3000} placeholder="Ex.: preciso organizar agendamentos e reduzir tarefas manuais." /></label>
        <div className="quote-grid"><SelectField name="budget" label="Investimento previsto" options={budgets} /><Field name="deadline" label="Prazo desejado" placeholder="Ex.: próximo mês" /></div>
      </div>
      <div className="quote-block">
        <p className="eyebrow">04 / REVISÃO</p><h2>Revise sua solicitação</h2>
        <p id="quote-privacy">{canSubmit ? 'A ADMulti utiliza os dados informados para analisar e responder à solicitação de orçamento. Eles serão processados no site e registrados em uma planilha privada do Google. O envio não autoriza marketing. Para dúvidas ou solicitações sobre seus dados, escreva para barreda@admulti.com.br. Não informe senhas, documentos ou informações sensíveis.' : 'Nesta prévia, os dados ficam apenas na memória desta página e não são enviados nem armazenados pela ADMulti. Não informe senhas, documentos pessoais ou informações sensíveis. Use dados fictícios para testar.'}</p>
        <label className="quote-consent"><input type="checkbox" name="privacy" required aria-describedby="quote-privacy" /><span>Li e compreendi o aviso de privacidade. *</span></label>
        {errors.length > 0 && <div ref={errorRef} tabIndex={-1} role="alert" className="quote-error"><strong>Confira os campos:</strong><ul>{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
        <div className="button-row"><button className="button primary" type="submit">Revisar solicitação</button><button type="button" className="button secondary" onClick={reset}>Limpar</button></div>
        <p className="quote-note">{canSubmit ? 'Revise as informações e confirme o envio no resumo.' : 'Modo de demonstração: o envio real depende da ativação da integração.'}</p>
      </div>
      </fieldset>
    </form>
    <aside className="quote-aside">
      <div className="quote-summary"><p className="eyebrow">ADMulti / PRÉVIA</p><h2>Sua seleção</h2>
        {selected.length ? <ul>{services.filter(service => has(service.id)).map(service => <li key={service.id}>{service.label}</li>)}</ul> : <p>Nenhuma solução selecionada.</p>}
        <p>O orçamento será elaborado conforme escopo e necessidade. Nenhum preço ou contratação é confirmado nesta etapa.</p>
      </div>
      {draft && <div className="quote-summary" ref={resultRef} tabIndex={-1} aria-live="polite">
        <p className="eyebrow">REVISÃO LOCAL</p><h2>Solicitação pronta para revisão</h2>
        <p><strong>Não enviada.</strong> Confira os dados antes de confirmar.</p>
        <dl>{([['Empresa', draft.company], ['Responsável', draft.contact], ['E-mail', draft.email], ['WhatsApp', draft.whatsapp], ['Necessidade', draft.details], ['Investimento', draft.budget], ['Prazo', draft.deadline], ...selectedDetails(draft)] as [string, string][]).filter(([,value]) => value).map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        {canSubmit && <button className="button primary" type="button" disabled={sending} onClick={send}>{sending ? 'Enviando…' : 'Confirmar e enviar'}</button>}
        {submission?.error && <p role="alert" className="quote-error">{submission.error}</p>}
      </div>}
      {submission?.protocol && <div className="quote-summary" role="status"><h2>Solicitação recebida</h2><p>Seu protocolo: <strong>{submission.protocol}</strong></p><p>Vamos analisar sua necessidade. Nenhum preço ou contratação foi confirmado.</p></div>}
    </aside>
  </div>
}
