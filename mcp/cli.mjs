#!/usr/bin/env node
// Lo que se ejecuta desde otro proyecto con «npx github:Moises031192/Faro»:
//
//   (nada)            arranca el servidor MCP
//   init              prepara el proyecto para usar Faro DS (mcp/init.mjs)
//   check [archivos]  revisa sus pantallas con las reglas de Faro DS (mcp/check.mjs)
const [comando, ...resto] = process.argv.slice(2)

const AYUDA = `Faro DS

  faro-ds                    arranca el servidor MCP, para un agente de IA
  faro-ds init               prepara este proyecto para usar Faro DS
  faro-ds check [archivos]   revisa las pantallas de este proyecto; sin archivos, todas`

if (comando === undefined || comando === 'mcp') await (await import('./server.mjs')).arrancar()
else if (comando === 'init') await (await import('./init.mjs')).init(resto)
else if (comando === 'check') await (await import('./check.mjs')).check(resto)
else {
  const pideAyuda = /^(?:help|-h|--help)$/.test(comando)
  console[pideAyuda ? 'log' : 'error'](pideAyuda ? AYUDA : `No existe el comando «${comando}».\n\n${AYUDA}`)
  process.exitCode = pideAyuda ? 0 : 1
}
