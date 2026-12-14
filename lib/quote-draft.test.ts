import assert from 'node:assert/strict'
import test from 'node:test'
// @ts-expect-error -- Node strip-types requires explicit extension.
import { validateDraft, selectedDetails, type QuoteDraft } from './quote-draft.ts'
const valid: QuoteDraft = { company: 'Empresa teste', contact: 'Contato teste', email: 'teste@example.com', whatsapp: '', services: ['site'], details: 'Uma landing page', budget: 'Não definido', deadline: '', privacyAcknowledged: true }
test('aceita solicitação válida com e-mail', () => assert.deepEqual(validateDraft(valid), []))
test('aceita WhatsApp sem e-mail', () => assert.deepEqual(validateDraft({...valid,email:'',whatsapp:'(11) 90000-0000'}), []))
test('rejeita ausência de contato', () => assert.ok(validateDraft({...valid,email:''}).some(e => e.includes('WhatsApp'))))
test('rejeita e-mail incorreto e telefone inválido', () => assert.equal(validateDraft({...valid,email:'incorreto',whatsapp:'abcdefghij'}).length,2))
test('exige quantidade NFC somente se selecionado', () => { assert.ok(validateDraft({...valid,services:['nfc']}).length); assert.deepEqual(validateDraft({...valid,services:['nfc'],nfcQuantity:'5'}),[]) })
test('rejeita quantidade NFC fracionária, zero ou excessiva', () => { for (const nfcQuantity of ['0','1.5','100001']) assert.ok(validateDraft({...valid,services:['nfc'],nfcQuantity}).length) })
test('exige serviço e ciência do aviso', () => assert.equal(validateDraft({...valid,services:[],privacyAcknowledged:false}).length,2))
test('não inclui detalhes de serviço desmarcado', () => assert.deepEqual(selectedDetails({...valid,nfcQuantity:'5',websiteType:'Landing page'}), [['Tipo de site','Landing page']]))

test('aceita empresa vazia', () => assert.deepEqual(validateDraft({...valid,company:''}),[]))
test('exige responsável mesmo sem empresa', () => assert.ok(validateDraft({...valid,company:'',contact:' '}).some(e => e.includes('responsável'))))
