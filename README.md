# Nosso vaso

App de casal que roda no navegador e pode ser instalado no celular. Cada lembrança vira um lírio num vaso em 3D.

- Fotos, cartinhas e planos ficam só no aparelho de quem usa. Nada pessoal fica neste repositório.
- `index.html`: telas e lógica. `vaso3d.js`: o vaso. `sw.js`: uso sem internet.
- Ao mudar qualquer arquivo, suba o número da versão em `sw.js`.

## Ligação dos dois celulares
Os dados moram no aparelho e sobem pro Supabase (`nuvem.js`). A chave que aparece no código é pública: quem protege são as regras de `banco/cofre.sql`, que só deixam passar os dois. A entrada é por código de uso único (`banco/entrar.ts`).
