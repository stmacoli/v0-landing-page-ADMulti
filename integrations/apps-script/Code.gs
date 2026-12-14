/**
 * ADMulti Comercial v0.4 — script vinculado à planilha.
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
    if (!sheet || sheet.getMaxRows()<503 || sheet.getMaxColumns()<22) return response_(false,{code:'CONFIG'});
    var rows=sheet.getRange(4,1,500,22).getValues(), now=new Date(), year=Utilities.formatDate(now,'America/Sao_Paulo','yyyy');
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
    // Atomic batch: write only input A:M and technical T:V; preserve N:S and prefilled formulas.
    Sheets.Spreadsheets.batchUpdate({requests:[
      {updateCells:{start:{sheetId:sheetId,rowIndex:rowIndex,columnIndex:0},rows:[{values:a.map(value_)}],fields:'userEnteredValue'}},
      {updateCells:{start:{sheetId:sheetId,rowIndex:rowIndex,columnIndex:19},rows:[{values:[packet.requestId,fingerprint,packet.originHash].map(value_)}],fields:'userEnteredValue'}}
    ]},spreadsheetId);
    return response_(true,{protocol:protocol});
  } catch (_) {return response_(false,{code:'UNAVAILABLE'});}
  finally {lock.releaseLock();}
}
