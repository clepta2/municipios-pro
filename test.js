import worker from './worker.js';

console.log('🧪 Iniciando Bateria de Testes do MunicipiosPro (5.570 Cidades IBGE)...\n');

let pass = 0;
function assert(cond, msg) {
  if (cond) {
    pass++;
    console.log(`  ✅ ${msg}`);
  } else {
    console.error(`  ❌ FALHA: ${msg}`);
    throw new Error(msg);
  }
}

// 1. Teste de Busca de Município por Nome
const reqBusca = new Request('https://api.test/api/municipios/busca?q=São+Paulo');
const resBusca = await worker.fetch(reqBusca);
assert(resBusca.status === 200, 'Busca por nome retorna 200 OK');
const bodyBusca = await resBusca.json();
assert(bodyBusca.ok === true && bodyBusca.resultados.length > 0, 'Encontra São Paulo');
assert(bodyBusca.resultados[0].codigoIbge === '3550308', 'Código IBGE de São Paulo correto (3550308)');

// 2. Teste de Consulta por Código IBGE
const reqIbge = new Request('https://api.test/api/municipios/3550308');
const resIbge = await worker.fetch(reqIbge);
assert(resIbge.status === 200, 'Consulta direta por IBGE retorna 200 OK');
const bodyIbge = await resIbge.json();
assert(bodyIbge.municipio.nome.includes('Paulo'), 'Nome retornado confere com o código');
assert(bodyIbge.municipio.latitude !== undefined, 'Latitude presente');

// 3. Teste de Cálculo de Distância Haversine (São Paulo -> Rio de Janeiro)
const reqDist = new Request('https://api.test/api/municipios/distancia?origem=3550308&destino=3304557');
const resDist = await worker.fetch(reqDist);
assert(resDist.status === 200, 'Cálculo de distância responde 200 OK');
const bodyDist = await resDist.json();
const distKm = bodyDist.logistica.distanciaLinhaRetaKm;
assert(distKm > 340 && distKm < 380, `Distância em linha reta compatível (~358km): ${distKm}km`);
assert(bodyDist.logistica.distanciaRodoviariaKm > 400, 'Distância rodoviária estimada calculada');
assert(bodyDist.logistica.distanciaAproximada === true && bodyDist.logistica.estimativaRodoviaria.rotaReal === false, 'Estimativa rotulada como aproximada, sem rota real');
assert(bodyDist.rota.provedor === 'estimativa-propria-haversine' && bodyDist.rota.coordenadas.length === 2 && bodyDist.rota.rodoviasPrincipais.length === 0, 'Rota é estimativa própria, sem trajeto nem rodovias inventadas');

// 4. Teste de Listagem de UFs
const reqUfs = new Request('https://api.test/api/municipios/ufs');
const resUfs = await worker.fetch(reqUfs);
assert(resUfs.status === 200, 'Listagem de UFs responde 200 OK');
const bodyUfs = await resUfs.json();
assert(bodyUfs.total === 27, 'Total de 27 Unidades Federativas confirmadas');

// 5. Somente leitura: escrita recusada com 405 + Allow
for (const method of ['POST', 'PUT', 'DELETE', 'PATCH']) {
  const res405 = await worker.fetch(new Request('https://api.test/api/municipios/distancia?origem=3550308&destino=3304557', { method }));
  assert(res405.status === 405, `${method} recusado com 405 (API somente leitura)`);
  assert(res405.headers.get('Allow') === 'GET, HEAD, OPTIONS', `${method} 405 traz Allow GET, HEAD, OPTIONS`);
  assert(res405.headers.get('Cache-Control') === 'no-store', `${method} 405 sem cache`);
}

// 6. Chave falsa não eleva limite: mesmo IP com prefixo inventado bate no 429
let ultimoStatus = 0;
for (let n = 0; n < 65; n++) {
  const r = await worker.fetch(new Request('https://api.test/api/municipios/busca?q=santos', {
    headers: { Authorization: 'Bearer mun_master_falso', 'cf-connecting-ip': '198.51.100.77' }
  }));
  ultimoStatus = r.status;
  if (n === 0) {
    assert(r.status === 200, 'Leitura com chave falsa responde 200 sem chave obrigatória');
    assert((r.headers.get('Cache-Control') || '').includes('max-age=86400'), 'Busca com cache longo');
    assert(!!r.headers.get('ETag'), 'Busca com ETag');
  }
}
assert(ultimoStatus === 429, 'Chave falsa não eleva limite: rajada do mesmo IP retorna 429');

console.log(`\n🎉 Todos os ${pass} testes do MunicipiosPro passaram com 100% de sucesso!`);
