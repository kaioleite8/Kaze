<div align="center">

# Kaze · 風

### Sua TV, do seu jeito.

Uma nova casa para seus aplicativos, filmes, séries e músicas na Samsung Tizen.

[![Versão](https://img.shields.io/github/v/release/kaioleite8/Kaze?color=b69cff&label=vers%C3%A3o)](https://github.com/kaioleite8/Kaze/releases)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-b69cff)](LICENSE)
[![Plataforma](https://img.shields.io/badge/plataforma-Samsung%20Tizen-171426)](#compatibilidade)
[![JavaScript](https://img.shields.io/badge/interface-JavaScript%20sem%20framework-171426)](#para-desenvolver)

[Baixar](https://github.com/kaioleite8/Kaze/releases/latest) · [Começar](#começar-a-usar) · [Criar fileiras](#seu-catálogo-suas-fileiras) · [Integrações](#as-peças-trabalham-juntas) · [Contribuir](CONTRIBUTING.md)

</div>

---

**Kaze transforma a tela inicial em um espaço que você organiza.** Escolha os aplicativos que ficam à mão, traga catálogos do Nuvio para perto deles e navegue por fileiras com o controle remoto. Ajuste as cores, o tamanho das capas e a disposição do conteúdo até a interface combinar com a sua TV.

O nome vem de **風 — kaze, “vento” em japonês**: uma inspiração para uma experiência visual leve, com navegação direta e paisagens do Aerial nos momentos de pausa.

Kaze é um fork de [Settle](https://github.com/SherrySingh03/settle), que nasceu de [Arn0](https://github.com/NelsonEU/arn0-tv). Preserva essa base e acrescenta personalização de fileiras, integração de catálogos e uma identidade visual própria.

## O que faz o Kaze diferente

- **Um dock contínuo.** Percorra os favoritos e os demais apps visíveis com ← e →. A atualização aproveita os dois docks da versão anterior e reúne os apps repetidos na primeira posição em que aparecem.
- **Um menu lateral para suas fileiras.** Vá direto ao conteúdo desejado, mova listas e personalize cada uma sem percorrer toda a tela inicial.
- **Catálogos do Nuvio na Home.** Explore as fontes compatíveis do perfil ativo, confira uma prévia e transforme as listas que você escolher em fileiras.
- **Aparência que acompanha suas escolhas.** A cor escolhida aparece nos títulos e ícones das configurações. Na inicial os títulos são claros e os dois pontos do relógio são roxos. Os menus usam grafite, e o contorno do app em foco acompanha a marca.
- **Paisagens que fazem parte da experiência.** Aerial integrado à inatividade do launcher, com prévia, acesso às configurações e retorno à seleção anterior.
- **Controle da TV com Vetro.** Integração com o botão Home e os controles disponíveis na instalação do Vetro, incluindo volume, central de controle e informações de memória.

## Usar o Kaze sem root

Na Q60B, **Todos os apps**, **Fontes**, **Personalizar** e **Home Samsung** ficam no topo como ícones. O nome aparece ao focar cada um. **Home Samsung** abre o Smart Hub com os identificadores disponíveis no firmware. Para as demais preferências locais, abra a central com o botão vermelho ou dois toques em Reproduzir/Pausar.

- Em **Cores e tema**, ligue **Contorno de foco reforçado** para destacar a seleção do controle remoto no dock, nas capas e nos menus.
- Em **Aparência e desempenho**, use as setas para comparar opções na prévia. Selecione **Aplicar** para salvar ou **Cancelar** para voltar à configuração anterior.
- Em **Backup da organização**, escolha **Salvar organização neste Kaze**. A cópia inclui a ordem dos fixados, as fileiras e a aparência. Ela fica nos dados do aplicativo e é apagada se esses dados forem limpos. A opção **Restaurar cópia deste Kaze** mostra a data da gravação. A exportação em arquivo via Vetro requer acesso administrativo.

## Organizar a tela inicial

No dock, pressione **↑**, avance duas vezes com **→** e abra **Personalizar** para ajustar **Aparência e desempenho**. Escolha **Layout** e compare a prévia. O dock mostra seis aplicativos por vez nos três layouts. Selecionar um app exibe seu contorno de foco e o nome conforme a preferência. As capas nas fileiras são horizontais (16:9), com preferência pela arte panorâmica quando disponível. **Panorama** deixa mais espaço entre as fileiras. **Catálogo** aproxima a primeira fileira de conteúdo do topo. **Só apps** centraliza o dock e deixa as fileiras acessíveis com ↓. Em **Menus → Cor de destaque**, use ← ou → para experimentar as sete cores. A cor personalizada já salva também aparece na lista. **Superfícies** alterna entre **Sólidas** (padrão) e **Vidro**. Selecione **Aplicar** para salvar. Voltar cancela a prévia.

Os fixados vêm primeiro. Em seguida aparecem os demais aplicativos da biblioteca, uma vez cada. Segure **OK** em um fixado, mova com ← ou → e confirme com OK. Segure **OK** sobre outro app para fixá-lo. Em **Todos os apps**, o menu de cada app permite desafixar. O filtro **Recentes** usa o histórico local de abertura. Para chegar à biblioteca a partir de qualquer posição do dock, pressione **↑ e OK**. Para abrir **Fontes** e escolher uma entrada da TV, pressione **↑, → e OK**.

As setas percorrem uma única fileira da esquerda para a direita. Tanto um toque quanto uma pressão contínua param no primeiro ou no último app. Para voltar, use a seta oposta.

Em **Personalizar**, **Tela inicial → Fundo → Cor lisa** usa a cor do tema e dispensa a atualização das fotos de parede. Em **Nomes dos apps**, escolha entre **Sempre visíveis** e **Só no foco**. As duas escolhas podem ser combinadas com qualquer layout.

Em **Fontes**, a seleção começa na entrada que o Tizen informa estar em uso. Pressione **→** para dar um nome à entrada, como **PC (HDMI 2)**. O nome vale dentro do Kaze e pode ser restaurado pelo mesmo menu. **OK** abre a entrada. **TV ao vivo** aparece quando a TV informa uma entrada de antena ou cabo.

## Seu catálogo, suas fileiras

Uma boa Home deve mostrar o que você quer descobrir. No Kaze, as fontes do Nuvio podem ser o ponto de partida para montar essa seleção.

**Menu lateral → Criar fileira → Catálogos do Nuvio**

1. **Escolha a fonte ou busque pelo nome.** Os catálogos compatíveis são agrupados por provedor. Há filtros para filmes e séries e paginação para listas maiores.
2. **Confira a prévia.** Veja uma amostra dos títulos antes de incluir a fileira. A integração verifica os metadados e mantém apenas títulos já lançados.
3. **Dê seu toque.** Defina nome, quantidade de títulos e, quando oferecido pela fonte, gênero.
4. **Escolha o lugar.** Posicione a nova fileira depois de uma lista existente ou no final da Home.

Depois de adicionar, você pode mudar tamanho das capas, espaçamento, títulos, ano, nota, ranking, ordenação, cores e comportamento de fundo, conforme o tipo de conteúdo.

Além dos catálogos, é possível criar seleções por **temas, gêneros, países e décadas no TMDB**, ou filtrar títulos de uma fileira existente.

> A seleção disponível depende das fontes configuradas no Nuvio. Catálogos que exigem pesquisa ou parâmetros ainda não suportados não são oferecidos como fileiras. O limite atual é de 20 fileiras personalizadas.

Ao trocar de perfil ou alterar as fontes no Nuvio, use **Sincronizar fontes do Nuvio** no navegador de catálogos.

## Personalização sem começar de novo

- **Por fileira:** nome, ícone, visibilidade, posição, quantidade e opções de aparência.
- **Tema geral:** cor principal, código hexadecimal personalizado, fundo dos painéis e cor dos textos.
- **Cores por serviço:** destaque próprio para cada origem, com opção de seguir a cor geral do tema.
- **Perfis de aparência:** Compacto, Cinema e Leve, além de combinações salvas.
- **Desfazer:** recupere alterações recentes na organização e na aparência.
- **Backup de organização:** exporte e restaure o dock, as fileiras e preferências visuais. Credenciais e conexões de conta não fazem parte desse backup.

Os nomes internos de armazenamento foram mantidos para aproveitar as preferências existentes da instalação compatível.

## As peças trabalham juntas

### Nuvio Legacy

O navegador de catálogos lê as fontes do perfil ativo por uma ponte local na TV. As listas escolhidas fornecem conteúdo para as fileiras; os títulos compatíveis usam a integração de abertura no Nuvio.

As URLs privadas dos addons permanecem no cache protegido da ponte. A organização do launcher usa identificadores opacos para referenciar os catálogos.

### TizenTube

Fileiras de vídeos dos canais selecionados, miniaturas e imagem maior do vídeo em foco. A abertura de vídeos e a faixa de recomendados dependem da ponte compatível do TizenTube instalada na TV.

### Spotify

Playlists reunidas em uma fileira, com capas, destaque da seleção e abertura no aplicativo Spotify. A biblioteca é fornecida pela integração local e permanece salva; o Kaze não inclui playlists de terceiros nem credenciais de conta.

### Vetro

Fornece a integração administrativa com a TV. Quando configurado, permite usar o Kaze no botão Home e acessar os controles compatíveis da televisão.

O launcher respeita os serviços de Home e controle do Vetro. Instalar o Kaze, por si só, não realiza o root nem configura a inicialização da TV.

### Aerial

Após o intervalo de inatividade escolhido, o Kaze pode abrir o [Aerial Screensaver](https://github.com/jeancarlos/aerial-tizen). A integração preserva a posição de navegação para o retorno e permite acessar a prévia e as configurações do Aerial.

O protetor atua com o launcher visível e parado, respeitando os bloqueios de reprodução e uso de outros aplicativos. O Aerial continua sendo um aplicativo separado.

> **As integrações são opcionais e têm requisitos próprios.** O pacote público do Kaze não instala as pontes do Spotify, TizenTube ou Aerial, não conecta contas e não substitui a configuração do Vetro. Sem os componentes necessários, os recursos correspondentes ficam indisponíveis.

## Pensado para o hardware da TV

Kaze usa HTML, CSS e JavaScript, sem framework de interface. O trabalho de rede é limitado e o conteúdo salvo pode ser reaproveitado:

- Fileiras personalizadas ocultas não geram atualização de catálogo.
- O conteúdo das fileiras usa cache de seis horas; a lista de fontes também tem cache próprio.
- A consulta de metadados do navegador de catálogos usa até três requisições simultâneas.
- A prévia consulta o catálogo escolhido, sem carregar todas as fontes de uma vez.
- O cache de metadados em memória é limitado.
- Os menus rolam internamente e mantêm a seleção visível, sem deslocar a tela inteira.

Essas medidas reduzem trabalho repetido. O desempenho final também depende da TV, das fontes, da rede e dos serviços em execução.

## Começar a usar

### 1. Baixe a versão pública

Os arquivos estão em **[Releases](https://github.com/kaioleite8/Kaze/releases/latest)**:

- `Kaze-<versão>.wgt`: aplicativo público **sem assinatura** e sem configuração pessoal.
- `Kaze-Nuvio-bridge-<versão>.zip`: ponte de leitura dos catálogos do Nuvio, distribuída separadamente.
- `SHA256SUMS.txt`: somas de verificação dos arquivos.

### 2. Assine e instale

Assine o WGT com suas ferramentas e certificados Samsung e instale pelo método de desenvolvimento compatível com a sua TV.

**A identificação atual é `SettleTv01.Settle`.** Instalar o Kaze substitui a instalação compatível do Settle; não cria um segundo launcher independente. Faça backup da organização antes de migrar.

### 3. Configure os recursos desejados

Para gerar uma versão com suas próprias chaves e opções, copie `src/js/config.local.example.js` para `src/js/config.local.js` e preencha apenas o que pretende usar.

Configure separadamente Vetro e as pontes das integrações desejadas. O exemplo local inclui os campos opcionais para catálogo e canais.

Não instale atualizações oficiais do Settle por cima do Kaze se quiser manter esta interface. As mudanças do upstream devem ser incorporadas ao código do fork, testadas e empacotadas como uma nova versão do Kaze.

## Privacidade por separação

**O projeto público não distribui contas, chaves de API, tokens, URLs privadas de addons, histórico pessoal, playlists pessoais ou certificados de assinatura.** Os arquivos de exemplo usam campos vazios.

- `src/js/config.local.js` e `private/` são ignorados pelo Git.
- `npm run build:public` exclui a configuração privada e usa uma configuração local vazia.
- `npm run build` pode incluir suas chaves e opções: o WGT local deve permanecer privado.
- O backup de organização não exporta logins nem credenciais.
- As fontes consultadas em uso continuam sujeitas às regras e políticas dos respectivos serviços.

Consulte [SECURITY.md](SECURITY.md) antes de distribuir pacotes ou trabalhar nas pontes de integração.

## Compatibilidade

Validado em **Samsung Q60B com Tizen 6.5**. Outros modelos e versões do Tizen precisam de testes próprios; esta validação não significa suporte universal.

O navegador de catálogos atual espera uma instalação compatível do Nuvio Legacy com dados em `NuvioTV002.Nuvio`. As funções administrativas dependem de Vetro e root disponíveis na TV.

## Para desenvolver

São necessários **Python 3 e Node.js**. A interface não exige dependências npm adicionais para compilar.

```bash
git clone --branch kaze https://github.com/kaioleite8/Kaze.git
cd Kaze

npm test
npm run preview
npm run build:public
```

A prévia abre em `http://127.0.0.1:8080`; ela não simula os serviços nativos da TV. O pacote público é gerado em `dist/`.

Para criar um pacote com sua configuração local:

```bash
cp src/js/config.local.example.js src/js/config.local.js
# Preencha os campos desejados no arquivo local.
npm run build
```

O diretório opcional `private/runtime/` permite manter configurações e recursos privados fora do código versionado. Ele participa apenas do build local.

### Estrutura

- `src/`: aplicativo que será empacotado.
- `src/js/nuvio-sources.js`: descoberta de catálogos e resolução de metadados.
- `src/js/luar-rows.js`: organização e atualização das fileiras.
- `src/js/luar-ui.js`: menu lateral e telas de personalização.
- `src/js/vetro.js`: comunicação com as integrações administrativas.
- `integrations/nuvio/`: ponte de leitura dos catálogos.
- `integrations/aerial/`: adaptador de retorno para o Aerial.
- `scripts/`: compilação, prévia e verificações.
- `tests/`: testes de comportamento das integrações.

O núcleo herdado está agrupado em `src/js/app.js`. Os módulos originais permanecem no histórico upstream. Alguns nomes internos de Settle, Luar e Nimbo foram preservados por compatibilidade com dados existentes.

### Ponte do Nuvio

Compile `integrations/nuvio/Catalogs.csproj` para `netcoreapp3.1`, usando um SDK .NET e os reference packs compatíveis com o runtime da TV.

Os arquivos `KazeNuvioCatalogs.dll`, `.deps.json` e `.runtimeconfig.json` devem ficar em `/home/owner/share/settle-personal/`, com permissão `600`, usando o acesso administrativo do Vetro. A pasta de cache criada pela ponte deve permanecer privada.

Alterar o adaptador do Aerial no repositório não atualiza o aplicativo Aerial automaticamente.

## Contribua

Ideias, relatos de problemas e melhorias são bem-vindos. Ao abrir uma issue, informe o modelo da TV, a versão do Tizen, a versão do Kaze e os passos para reproduzir o comportamento. **Remova chaves, URLs privadas, tokens e dados de conta dos logs e das imagens.**

Leia [CONTRIBUTING.md](CONTRIBUTING.md) antes de enviar código.

## Créditos e licença

Kaze é possível graças a [Settle](https://github.com/SherrySingh03/settle), de Sharandeep Singh, e [Arn0](https://github.com/NelsonEU/arn0-tv), de Arnaud Etienne. As integrações utilizam os projetos [Vetro](https://github.com/andrearicci93/vetro), [Aerial](https://github.com/jeancarlos/aerial-tizen) e [Nuvio Legacy](https://github.com/iqui27/nuvio-native-legacy).

Distribuído sob a [licença MIT](LICENSE), com os avisos de terceiros preservados em [NOTICE.md](NOTICE.md), [LICENSE-APL-Launcher](LICENSE-APL-Launcher) e nas licenças das fontes incluídas.

Logotipos pertencem aos respectivos titulares. Dados e imagens de conteúdo pertencem aos serviços que os fornecem. Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.

Kaze é um projeto independente, sem afiliação ou endosso da Samsung ou dos serviços integrados.
