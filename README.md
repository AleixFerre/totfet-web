# TotFet

PWA en Angular d'una llista de la compra compartida, simple, ràpida i segura.

<img src="src/assets/icons/icon.svg" alt="TotFet icon" width="144">

**[Obre l'aplicació](https://totfet.aleixferre.com/)** · [Com funciona](https://totfet.aleixferre.com/help)

## Què fa

- Llistes compartides, amb invitacions d'un sol ús.
- Compres agrupades per categories, cadascuna amb la seva icona i el seu color.
- Canvis en directe i notificacions del que afegeixen i compren els altres.
- S'instal·la com una aplicació al mòbil i a l'ordinador.
- També es pot fer servir des d'un assistent d'IA.

## Fes-la servir des d'un assistent

TotFet té un servidor [MCP](https://modelcontextprotocol.io), perquè un assistent d'IA pugui consultar i canviar les teves llistes. A [Claude Code](https://claude.com/claude-code) s'afegeix així:

```bash
claude mcp add -s user --transport http totfet https://totfet-web-mcp-production.up.railway.app/mcp
claude mcp login totfet
```

La segona ordre obre una pàgina per entrar amb el mateix usuari i contrasenya que a l'aplicació, o per crear un compte. Després ja li pots demanar coses com ara:

- «Què queda per comprar?»
- «Afegeix llet i dues barres de pa.»
- «Marca els ous com a comprats.»

També funciona amb altres clients MCP instal·lats a l'ordinador, com VS Code, però no amb els que s'obren al navegador. Si fa estona que ningú no el fa servir, la primera connexió pot fallar: torna-ho a provar.

## Tecnologies

- [Angular](https://angular.dev) i [RxJS](https://rxjs.dev)
- [Optimus UI](https://www.npmjs.com/package/@openng/optimus-ui), un fork de PrimeNG, per als components
- [Material Symbols](https://fonts.google.com/icons) per a les icones de les categories
- [Vitest](https://vitest.dev) per als tests
- [Bun](https://bun.com) per a les dependències

## Desenvolupament

Calen Bun i la versió de Node de [`.nvmrc`](.nvmrc).

```bash
bun install
bun run start
```

L'aplicació s'obre a `http://localhost:4200`.

> [!NOTE]
> Aquest repositori només conté l'aplicació web: el codi del backend i el del servidor MCP no són públics. En local, l'aplicació busca el backend a `http://localhost:3000`, i sense això només es poden veure l'inici de sessió i l'ajuda (`/help`). Per provar-la sencera, fes servir [la versió publicada](https://totfet.aleixferre.com/).

| Ordre | Descripció |
| --- | --- |
| `bun run start` | Engega l'aplicació i la recarrega a cada canvi. |
| `bun run test` | Executa els tests. |
| `bun run build` | Compila la versió de producció. |

## Estructura

| Carpeta de `src/app` | Contingut |
| --- | --- |
| `auth`, `login` | Sessió de l'usuari i pantalla d'entrada. |
| `home` | Pantalla principal: les compres, les categories i la barra inferior. |
| `lists`, `join` | Creació i gestió de les llistes, i entrada amb una invitació. |
| `notifications` | Notificacions push. |
| `update` | Actualització de l'aplicació instal·lada. |
| `help-page` | Ajuda animada. |
| `shared` | Components i utilitats comunes. |

## Publicació

Cada push a `master` passa els tests, compila l'aplicació i la publica a GitHub Pages amb [`deploy.yml`](.github/workflows/deploy.yml).

## Llicència

[MIT](LICENSE): pots fer servir, copiar, modificar i vendre el codi, sempre que en mantinguis l'avís de copyright i la llicència. Les dependències i els tipus de lletra tenen les seves pròpies llicències.
