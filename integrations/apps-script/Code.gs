/**
 * ADMulti Comercial v0.5 — script vinculado à planilha.
 * Propriedades do script: QUOTE_SHARED_SECRET, QUOTE_SHEET_ID.
 * Habilitar serviço avançado Google Sheets API (Sheets v4).
 * Não registrar payload, e-mail, telefone, IP, segredo ou exceções nos logs.
 */
function response_(ok, values) {
  return ContentService.createTextOutput(JSON.stringify(Object.assign({ok:ok},values||{})))
    .setMimeType(ContentService.MimeType.JSON);
}
function hex_(bytes) { return bytes.map(function(b){return ('0'+((b+256)%256).toString(16)).slice(-2);}).join(''); }
function equal_(a,b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  var diff=0; for(var i=0;i<a.length;i++) diff|=a.charCodeAt(i)^b.charCodeAt(i); return diff===0;
}
function doPost(e) {
  var props=PropertiesService.getScriptProperties();
  var secret=props.getProperty('QUOTE_SHARED_SECRET'), spreadsheetId=props.getProperty('QUOTE_SHEET_ID');
  if (!secret || secret.length<32 || !spreadsheetId) return response_(false,{code:'CONFIG'});
  var envelope, packet;
  try {
    if (!e || !e.postData || e.postData.contents.length>24000) return response_(false,{code:'INVALID'});
    envelope=JSON.parse(e.postData.contents);
    if (typeof envelope.payload!=='string' || !/^[a-f0-9]{64}$/.test(envelope.signature||'')) return response_(false,{code:'INVALID'});
    var expected=hex_(Utilities.computeHmacSha256Signature(envelope.payload,secret,Utilities.Charset.UTF_8));
    if (!equal_(envelope.signature,expected)) return response_(false,{code:'AUTH'});
    packet=JSON.parse(envelope.payload);
    if (!Number.isFinite(packet.timestamp) || Math.abs(Date.now()-packet.timestamp)>120000 ||
        !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(packet.requestId||'') ||
        !/^[a-f0-9]{64}$/.test(packet.originHash||'')) return response_(false,{code:'INVALID'});
    var d=packet.data;
    var max={company:180,contact:180,email:254,whatsapp:30,services:500,details:6500,budget:100,deadline:180};
    if (!d || Object.keys(max).some(function(k){return typeof d[k]!=='string'||d[k].length>max[k];}) ||
        !d.contact.trim() || !(d.email.trim()||d.whatsapp.trim()) || !d.services.trim() || !d.details.trim() ||
        d.privacyAcknowledged!==true || ['Até R$ 300','R$ 300 a R$ 1.000','R$ 1.000 a R$ 3.000','Acima de R$ 3.000','Não definido'].indexOf(d.budget)<0)
      return response_(false,{code:'INVALID'});
  } catch (_) { return response_(false,{code:'INVALID'}); }
  var lock=LockService.getScriptLock();
  if (!lock.tryLock(10000)) return response_(false,{code:'BUSY'});
  try {
    var sheet=SpreadsheetApp.openById(spreadsheetId).getSheetByName('Solicitações do site');
    if (!sheet || sheet.getMaxRows()<503 || sheet.getMaxColumns()<28) return response_(false,{code:'CONFIG'});
    var rows=sheet.getRange(4,1,500,28).getValues(), now=new Date(), year=Utilities.formatDate(now,'America/Sao_Paulo','yyyy');
    var fingerprint=hex_(Utilities.computeHmacSha256Signature(JSON.stringify(packet.data),secret,Utilities.Charset.UTF_8));
    var free=-1, maxNumber=0, perOrigin=0, global=0, protocolPrefix='SOL-'+year+'-';
    for(var i=0;i<rows.length;i++){
      var row=rows[i];
      if (row[19]===packet.requestId) {
        return equal_(String(row[20]),fingerprint) && /^SOL-\d{4}-\d{4,}$/.test(String(row[0]))
          ? response_(true,{protocol:row[0]}) : response_(false,{code:'CONFLICT'});
      }
      if (typeof row[0]==='string' && row[0].indexOf(protocolPrefix)===0) {
        var tail=row[0].slice(protocolPrefix.length);
        if (/^\d+$/.test(tail)) maxNumber=Math.max(maxNumber,Number(tail));
      }
      var stamp=row[1] instanceof Date ? row[1].getTime() : NaN;
      if (row[19] && Number.isFinite(stamp) && now.getTime()-stamp>=0 && now.getTime()-stamp<3600000) {
        global++; if(row[21]===packet.originHash) perOrigin++;
      }
      if (free<0 && row.every(function(v){return v===''||v===null;})) free=i;
    }
    if (perOrigin>=5 || global>=40) return response_(false,{code:'RATE_LIMIT'});
    if (free<0) return response_(false,{code:'FULL'});
    var protocol=protocolPrefix+String(maxNumber+1).padStart(4,'0');
    // Spreadsheet serial in São Paulo time zone. Explicit stringValue prevents formula injection.
    var local=Utilities.formatDate(now,'America/Sao_Paulo',"yyyy-MM-dd'T'HH:mm:ss");
    var serial=Date.parse(local+'Z')/86400000+25569;
    var a=[protocol,serial,'Site',packet.data.company,packet.data.contact,packet.data.email,packet.data.whatsapp,
      packet.data.services,packet.data.details,packet.data.budget,packet.data.deadline,'Sim','Nova'];
    function value_(v){return {userEnteredValue:typeof v==='number'?{numberValue:v}:{stringValue:String(v)}};}
    var rowIndex=free+3, sheetId=sheet.getSheetId();
    // Atomic batch: intake and notification queue, preserving N:S and formulas.
    Sheets.Spreadsheets.batchUpdate({requests:[
      {updateCells:{start:{sheetId:sheetId,rowIndex:rowIndex,columnIndex:0},rows:[{values:a.map(value_)}],fields:'userEnteredValue'}},
      {updateCells:{start:{sheetId:sheetId,rowIndex:rowIndex,columnIndex:19},rows:[{values:[packet.requestId,fingerprint,packet.originHash,'Pendente',packet.data.email.trim()?'Pendente':'Não aplicável'].map(value_)}],fields:'userEnteredValue'}}
    ]},spreadsheetId);
    return response_(true,{protocol:protocol});
  } catch (_) {return response_(false,{code:'UNAVAILABLE'});}
  finally {lock.releaseLock();}
}

/**
 * v0.5: processador da fila de notificações.
 * Configuração: HOSTINGER_MAIL_API_TOKEN, HOSTINGER_MAILBOX_ID e QUOTE_EMAIL_MODE=test.
 * Em teste, ambos os e-mails são destinados exclusivamente a contato@admulti.com.br.
 * Não altere para live antes de revisar privacidade, limites de envio e segurança.
 * Não cria notificações para registros anteriores à v0.5.
 */
function notificationConfig_() {
  var p=PropertiesService.getScriptProperties();
  var mode=p.getProperty('QUOTE_EMAIL_MODE'), token=p.getProperty('HOSTINGER_MAIL_API_TOKEN'), mailbox=p.getProperty('HOSTINGER_MAILBOX_ID');
  if (mode!=='test' && mode!=='live') return null;
  if (!token || !/^[A-Za-z0-9_-]+$/.test(mailbox||'')) return null;
  return {mode:mode,token:token,mailbox:mailbox,sheetId:p.getProperty('QUOTE_SHEET_ID')};
}
function instalarNotificacoes() {
  var config=notificationConfig_();
  if (!config || !config.sheetId) throw new Error('Configure as propriedades de notificação antes de instalar.');
  var sheet=SpreadsheetApp.openById(config.sheetId).getSheetByName('Solicitações do site');
  if (!sheet || sheet.getMaxColumns()<28) throw new Error('Estrutura v0.5 ausente.');
  var triggers=ScriptApp.getProjectTriggers().filter(function(t){return t.getHandlerFunction()==='processarNotificacoes';});
  if (!triggers.length) ScriptApp.newTrigger('processarNotificacoes').timeBased().everyMinutes(5).create();
  else if(triggers.length>1) triggers.slice(1).forEach(function(t){ScriptApp.deleteTrigger(t);});
}
function pausarNotificacoes() {
  ScriptApp.getProjectTriggers().filter(function(t){return t.getHandlerFunction()==='processarNotificacoes';}).forEach(function(t){ScriptApp.deleteTrigger(t);});
}
function escapeHtml_(s) {
  return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function notificationMessage_(job,mode) {
  var row=job.row, internal=job.kind===0, protocol=String(row[0]), test=mode==='test';
  var subject=(test?'[TESTE] ':'')+(internal?'Nova solicitação de orçamento | ':'Recebemos sua solicitação | ')+protocol;
  var intro=internal?'Uma nova solicitação foi registrada na planilha comercial.':'Olá, '+String(row[4])+'. Recebemos sua solicitação de orçamento e vamos analisar suas necessidades.';
  var fields=internal?[
    ['Protocolo',protocol],['Responsável',row[4]],['Empresa',row[3]||'Não informada'],
    ['E-mail',row[5]||'Não informado'],['WhatsApp',row[6]||'Não informado'],
    ['Soluções',row[7]],['Investimento previsto',row[9]||'Não definido'],['Prazo',row[10]||'Não informado']
  ]:[['Protocolo',protocol],['Soluções',row[7]]];
  var end=internal?'Consulte a aba Solicitações do site para analisar os detalhes e elaborar o orçamento.':'Este e-mail confirma apenas o recebimento. Nenhum preço, prazo de entrega ou contratação foi confirmado. Guarde o protocolo para acompanhar seu atendimento.';
  var testNote=test?'AMBIENTE DE TESTES — mensagem destinada somente à ADMulti.':'';
  var html='<div style="max-width:620px;margin:auto;font-family:Arial,sans-serif;color:#08090F;border:1px solid #E5E2E8;border-radius:12px;overflow:hidden"><div style="padding:24px;background:#750097;color:#FFFFFF;font-size:24px;font-weight:700">ADMulti</div><div style="padding:24px"><h2 style="margin:0 0 16px">'+escapeHtml_(internal?'Nova solicitação':'Solicitação recebida')+'</h2><p>'+escapeHtml_(testNote)+'</p><p>'+escapeHtml_(intro)+'</p><table style="width:100%;border-collapse:collapse">'+fields.map(function(f){return '<tr><td style="padding:8px;border-bottom:1px solid #E5E2E8;color:#66636B">'+escapeHtml_(f[0])+'</td><td style="padding:8px;border-bottom:1px solid #E5E2E8">'+escapeHtml_(f[1])+'</td></tr>';}).join('')+'</table><p>'+escapeHtml_(end)+'</p><p style="font-size:13px;color:#66636B">ADMulti · clareza, controle e crescimento<br>contato@admulti.com.br</p></div></div>';
  return {to:[test||internal?'contato@admulti.com.br':String(row[5]).trim()],displayName:'ADMulti',subject:subject,text:[testNote,intro,fields.map(function(f){return f[0]+': '+f[1];}).join('\n'),end,'ADMulti — contato@admulti.com.br'].filter(Boolean).join('\n\n'),html:html};
}
function notificationPatch_(sheet,rowIndex,kind,status,detail,now) {
  function val(v){return {userEnteredValue:{stringValue:String(v)}};}
  var cols=[22+kind,24+kind,26+kind],values=[status,now,detail];
  Sheets.Spreadsheets.batchUpdate({requests:cols.map(function(col,i){return {updateCells:{start:{sheetId:sheet.getSheetId(),rowIndex:rowIndex,columnIndex:col},rows:[{values:[val(values[i])]}],fields:'userEnteredValue'}};})},sheet.getParent().getId());
}
function claimNotification_(config) {
  var lock=LockService.getScriptLock();
  if(!lock.tryLock(5000)) return null;
  try {
    var sheet=SpreadsheetApp.openById(config.sheetId).getSheetByName('Solicitações do site');
    if(!sheet||sheet.getMaxColumns()<28) return null;
    var rows=sheet.getRange(4,1,500,28).getValues(),now=new Date().toISOString();
    for(var i=0;i<rows.length;i++){
      var row=rows[i];
      if(!row[19]||!/^SOL-\d{4}-\d{4,}$/.test(String(row[0]))) continue;
      for(var kind=0;kind<2;kind++){
        var status=row[22+kind],stamp=Date.parse(String(row[24+kind]));
        if(status==='Processando' && (!Number.isFinite(stamp)||Date.now()-stamp>15*60*1000)) {
          notificationPatch_(sheet,i+3,kind,'Revisar','TIMEOUT_INDETERMINADO',now);
          continue;
        }
        if(status!=='Pendente') continue;
        if(row[12]==='Spam'||row[12]==='Encerrada') {notificationPatch_(sheet,i+3,kind,'Cancelado','STATUS_ATENDIMENTO',now);continue;}
        if(row[16]!=='OK') continue;
        if(kind===1 && (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(String(row[5]).trim()))) {
          notificationPatch_(sheet,i+3,kind,'Não aplicável','SEM_EMAIL_VALIDO',now);continue;
        }
        notificationPatch_(sheet,i+3,kind,'Processando','',now);
        return {row:row,id:row[19],kind:kind,claim:now};
      }
    }
    return null;
  } finally {lock.releaseLock();}
}
function settleNotification_(config,job,status,detail) {
  var lock=LockService.getScriptLock();
  if(!lock.tryLock(10000)) return;
  try {
    var sheet=SpreadsheetApp.openById(config.sheetId).getSheetByName('Solicitações do site'),rows=sheet.getRange(4,20,500,9).getValues();
    for(var i=0;i<rows.length;i++) {
      var row=rows[i];
      if(row[0]===job.id && row[3+job.kind]==='Processando' && row[5+job.kind]===job.claim) {
        notificationPatch_(sheet,i+3,job.kind,status,detail,new Date().toISOString());return;
      }
    }
  } finally {lock.releaseLock();}
}
function processarNotificacoes() {
  var config=notificationConfig_();
  if(!config||!config.sheetId)return;
  // Process at most six messages per execution. Failed or uncertain sends are never auto-retried.
  for(var i=0;i<6;i++){
    var job=claimNotification_(config);
    if(!job)return;
    var status='Revisar',detail='ENVIO_INDETERMINADO';
    try{
      var message=notificationMessage_(job,config.mode);
      var response=UrlFetchApp.fetch('https://api.mail.hostinger.com/api/v1/mailboxes/'+encodeURIComponent(config.mailbox)+'/send',{
        method:'post',contentType:'application/json',headers:{Authorization:'Bearer '+config.token,Accept:'application/json'},
        payload:JSON.stringify(message),muteHttpExceptions:true,followRedirects:false,validateHttpsCertificates:true
      });
      var http=response.getResponseCode();
      detail='HTTP_'+http;
      if(http===204)status=config.mode==='test'?'Teste aceito':'Aceito';
    }catch(_){}
    settleNotification_(config,job,status,detail);
    if(status==='Revisar')return;
  }
}
