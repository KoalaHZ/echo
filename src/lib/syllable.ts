// Spelling spans, not phonetic transcriptions. Capitals here indicate the letters
// to underline. Preserve the learner's original punctuation and case on screen.
const examples = `
prePAYment prePAYments PAYment PAYments apPROVE apPROVES apPROVED apPROVing apPROVal apPROVals
tranSACtion tranSACtions prePARing prePARE prePARED aBOUT toDAY beFORE AFterwards
FIGure FIGures BUDget BUDgets BUDgeting THOUsand THOUsands DOLlar DOLlars perCENT
perCENTage perCENTages SLIGHTly QUARter QUARters QUARterly OVer UNder ROUGHly
TOtal TOtals NUMber NUMbers NEARest MONey MILlion MILlions BILlion BILlions
DOUble DOUble-check exECutive exECutives deCIsion deCIsions fiNANcial fiNANcially
reVIEW reVIEWED reVIEWS reVIEWing conFIRM conFIRMED conFIRMing confirMAtion rePORT rePORTS
DEADline DEADlines MINute MINutes SECond SEConds CUStomer CUStomers supPLIer supPLIers
deLIVery deLIVeries inVESTment inVESTments dePOSit dePOSits inTERnal inTERnally
acCOUNT acCOUNTS acCOUNTing acCOUNTant ACtual ACtually AUdit AUdits AUditor AUditors
INterest INterests INterested REVenue REVenues PENalty PENalties inCREASED
comMITment comMITments obJECtion onLINE OFFline WEBsite CHANgi SINGapore
conDItion conDItions disCOUNTed aGREE aGREED aGREEment aGREEments conSIDer
REConcile ecoNOMic eCONomy eQUIPment MORNing EVening afterNOON
imPORtant imPORtance inFORMED MEETing MEETings WEEKly DAIly beCAUSE aGAIN
reQUEST reQUESTS reQUIRE reQUIRED reQUIREment reQUIREments unTIL withOUT
proPOSal proPOSals neGOtiate negotiAtion negotiAtions corRECT corRECTly
INvoice INvoices Overtime SCHEDule SCHEDuled SCHEDuling EVery EVeryone EVerything
possiBILity POSsible imPACTful SPOken ENGlish SENtence SENtences PRACtice
LITtle WRITten SEParately FInal reVISED GOing TRIal HIGHer oRIGinal valuAtion BUSiness asSUMPtions WEDnesday
PERson Email reMAINing proPOSED LOWer LIcence SINgle reconciliAtion TAble FOREcast HAPpened imMEdiately SOMEthing
STATEment RENTal comPARison outSIDE SETtle reCURring overDUE thirTEEN ANyone OFten Able PEOple REcent fifTEEN eighTEEN
PRIor priORity SIMple proJECted SAMple arRIVED disPUTed OFfered reasSESS QUIet PAYback LEVel HAVen SEAsonal SEVenty
FINished CENtre atTACHED MANagement reNEWED comPARED exPECted CENtres CANcelled OPtional nineTEEN WAREhouse SHOWing
NARrower TItle REAson FORmulas emPLOYee APples LOVEly NOOdles SOMEtimes TRAVel fourTEEN TIMEline FOLlowing STATEments
CLOSEly SOMEtime reCEIVED CHECKlist PERsonal PROcessed unMATCHED comMITted reQUESTed SETtlement inCLUDing unexPLAINED
BOTtleneck REACHes LIKEly MILEstone proMOtional VERbal exPLAINED anNOUNCEment PARcel ORdered SOMEwhere yourSELVES
CAREfully downSTAIRS reCORded overSEAS priORitise anyMORE acCRUal disCUSSED reFURbishment unCHANGED MODelled BENCHmark
arRANGEment upSTAIRS comPLETed unSIGNED STAble reLEASED deFERRED PAYout conDItional reOpen disCUSsions proTECted
susPENDing CIRculated elseWHERE fluctuAtions ratioNALE reLATing unsatisFACtory LIcensing SETtled unreSOLVED subMITted
exTERnally DOing reLAXing GARdens deLIVered FLOWers eLEVen STRESSful HOMEtown TRYing SUDden NOticed TOWer LONEly
diVERGED eTERnal TWINkle DUMPty TOtally DIFferently reconciliAtions unAUdited GENtle MIDdle SAMples unreDACted
unUSED halfWAY ORganised arRANGED BEing GUIDance SEVenth fifTEENTH PORtal REAsons TIMEsheets LOWered NUMbered supPORted
FInalise reinSTATEment inSTALLED reVEALED rePLACing adDRESSED SHORTen BAREly AUthorised reLEASing inCLINED GROWing
RIval reTURNing imPROVED exPErienced BORrowing punctuALity NORmal USEful NORmalised unCERtain PAYing arRANGEments
reSUMing BALances comMITting RIvals nonCORE SAFEguard COSTed atTRACting BUYers SOLEly reLAtionships deCLARED disCLOSED
AUthorising HIGHlighting unTRACKED nonreCURring comPARing reasSURE exPLICitly beYOND reQUESTing asSESSED suppleMENtal
reTURNED deDUCTing reDUCED alTERnatively asSUMing transFERRED ISsuing LOWest reJECTing adJOURNing exCHANGED
reOpening unsupPORted disPATCHED remediAtion reVISing unCHECKED emPLOYees PRIvately reNEWing rePAIRED OUTlining
reSPONDing interRUPTing PRESsured exTERnal disCLOSing reMOVED MAYbe TAKEaway TEMperature AIRcon deCLINED PREschools
LAbel supPOSED rePLACEment COVered TRAVelling CENtimetres STAYing inDOORS LATEly EVEnings RECipe reSTARTed TYPical
SIGnal RECipes PERsonally conVINCED aCHIEVEment conDENSED proFESsional HOPEfully TEACHes creATed PUBlished COLleagues
LISten reLAXED BOTtles LAPtop HOUses reCOVering situAtion sevenTEEN sixTEEN exCLUDing SAYing SOMEwhat PLEAsant
Equalling CHERishing acQUIRing COLleague disCERNing comMENCED LIStening Iron aCHIEVED enTHUsiasm FRITtered
deLIBerately SIMpler comPLETEly GLISters WHISpered BLOWing FLOWer Eden CHILLest WRINkled RHYthm MOVEment WANdered
GOLden unBROKE FROzen TRAVeler TRODden KNOWing TRAVeled HEAVen comPLEXion unTRIMMED GLOWing TOWel CUDdle CAREful CIRcle
NOOdle GATHered outSTANDing underSTAND underSTANDing exACT exACTly exAMple beTWEEN colLATeral reSPOND
inSTEAD reSPONsible inSPECtion inSPECT inSTALLation throughOUT inSTALment inSTALments reSTATE
inVESTors reinSTATed perSPECtive disCREtion disCREtionary unSTAble reSTORE whenEVer subLET HANDover
reLIable unABLE reasSIGNing upDATed reVISit comPLIance reNEWal deLAYing conSISTent reFUNDable
SEVen inVOLVED ANy ANything Even EVidence ENter ANalysts EVer AVerage ANyway ANytime ANywhere ELephant
VOLume METHod LIMits FRONTline MINimum DOCuments MANager LIMit FINish PROFit VISit CREDit REFerence VERify VERified
`;
const known = new Map(examples.trim().split(/\s+/).map(sample => {
  const match = /[A-Z]+/.exec(sample)!;
  return [sample.toLowerCase(), [match.index, match[0].length] as const];
}));

// In isolation a choice between these noun/verb readings would be misleading.
const ambiguous = new Set(("record records object subjects subject permit import imports export exports " +
  "present presents produce project projects progress contract contracts conduct transfer transfers " +
  "increase increases decrease decreases update updates conflict conflicts discount discounts " +
  "reject protest suspect content contest address finance refuse detail research impact").split(" "));

/** Map the dictionary's primary stress to English spelling conservatively.
 * Reject ambiguous alignments, missing stress and monosyllables. */
function align(word: string, ipa: string): readonly [number,number] | undefined {
  const sound = ipa.split(/[ ,;/]/)[0];
  const parts = sound.split("ˈ");
  if (parts.length !== 2 || word.length < 3 || word.length > 40) return;
  const vowels = (s:string) => s.match(/[aiueoɪɑəæʌɒɜɛɔʊɐɚɝє]+/g)?.length ?? 0;
  const index = vowels(parts[0]);
  // A final silent e, the i of -tion and u of qu aren't separate nuclei.
  const spelling = word.replace(/qu/g,"q_").replace(/([stc])i(?=o[n]|al|ous)/g,"$1_")
    .replace(/([^aeiouy])e(?=s?$)/,"$1_");
  const nuclei = [...spelling.matchAll(/[aeiouy]+/g)];
  if (!nuclei[index] || nuclei.length < 2 || index + vowels(parts[1]) !== nuclei.length) return;
  const boundaries = nuclei.slice(1).map((next,i) => {
    const left = nuclei[i].index! + nuclei[i][0].length;
    const cluster = word.slice(left,next.index);
    const onset = /(?:tch|scr|str|[sctpgbdf]r|[cbpfgl]l|[ctspw]h|qu|[sct]i|[a-z])$/.exec(cluster);
    return next.index! - (onset?.[0].length ?? 0);
  });
  const start = index ? boundaries[index-1] : 0;
  const end = boundaries[index] ?? word.length;
  return [start, end-start];
}

export function syllable(token:string, ipa = ""): [string,string,string] {
  const plain: [string,string,string] = [token,"",""];
  const match = /^([^a-zA-Z0-9]*)([a-zA-Z]+(?:-[a-zA-Z]+)*)(?:['’]s)?[^a-zA-Z0-9]*$/.exec(token);
  if (!match) return plain;
  const word = match[2].toLowerCase();
  if (ambiguous.has(word) || /^[A-Z]{2,4}$/.test(match[2])) return plain;
  const range = known.get(word) ?? (!word.includes("-") ? align(word,ipa) : undefined);
  if (!range) return plain;
  const start = match[1].length + range[0];
  return [token.slice(0,start),token.slice(start,start+range[1]),token.slice(start+range[1])];
}
