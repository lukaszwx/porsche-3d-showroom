# Porsche 911 | Estúdio 3D

Estudo independente de visualização automotiva, desenvolvido por Lucas Neves. Não possui vínculo com a Porsche AG.

## Funcionalidades

- Exploração do modelo 3D disponível (Porsche 911).
- Personalização da pintura e do acabamento das rodas.
- Rotação manual, zoom, rotação automática opcional e restauração da câmera.
- Configurações representadas na URL, interface responsiva e mensagens de carregamento e erro.

## Estrutura

- `app/`: páginas, metadados, estilos globais e compatibilidade com a rota antiga do 911.
- `components/Visualizador.tsx`: carregamento apenas no navegador e tratamento de falhas.
- `components/Configurador.tsx`: controles, estado e cena.
- `components/Modelo.tsx`: carregamento GLB e seleção dos materiais.
- `lib/veiculo.ts`: veículo e opções de personalização.
- `public/models/`: arquivo GLB original (aproximadamente 25 MB).

Os nomes próprios, caminhos legados, APIs de bibliotecas e identificadores internos do GLB permanecem no formato exigido. O código autoral usa português sempre que possível.

## Execução local

```sh
npm ci
npm run dev
npm run lint
npm run build
```

## Observação sobre os recursos

A origem e a licença do modelo GLB e do logotipo existentes precisam ser documentadas antes de redistribuição comercial. Nenhum modelo adicional foi incluído nesta versão.
